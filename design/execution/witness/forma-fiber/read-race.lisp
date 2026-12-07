;; One run starts with a resource already open and one pending read ticket.
(type Event
  (Tagged (Offer {:value String}) Stop Settle Close))

(type ReadExit
  (Tagged (Success {:value String}) Interrupted))

(type ReadState
  (Tagged
    Waiting
    (Offered {:value String})
    Stopped
    (Releasing {:body-exit ReadExit})
    (Done {:exit ReadExit})))

(type Step {:state ReadState :trace (List String)})

(: step (-> ReadState Event Step))
(define step [state event]
  (match event
    (Offer {:value value})
      (match state
        Waiting {:state (ReadState.Offered {:value value}) :trace ["offer:accepted"]}
        _ {:state state :trace ["offer:rejected"]})
    Stop
      (match state
        (Offered {:value _}) {:state ReadState.Stopped :trace ["stop"]}
        _ {:state state :trace ["stop:out-of-scope"]})
    Settle
      (match state
        (Offered {:value value})
          {:state (ReadState.Releasing {:body-exit (ReadExit.Success {:value value})})
           :trace ["native:settled" "release:start"]}
        Stopped
          {:state (ReadState.Releasing {:body-exit ReadExit.Interrupted})
           :trace ["native:settled" "release:start"]}
        _ {:state state :trace ["settle:rejected"]})
    Close
      (match state
        (Releasing {:body-exit exit})
          {:state (ReadState.Done {:exit exit}) :trace ["release:close" "exit:published"]}
        _ {:state state :trace ["close:rejected"]})))

(type Replay
  (Tagged End (Next {:step Step :rest Replay})))

(: replay (-> ReadState (List Event) Replay))
(define replay [state events]
  (if (= (count events) 0)
    Replay.End
    (let [next (step state (first events))]
      (Replay.Next {:step next :rest (replay next.state (rest events))}))))

{:stopped (replay ReadState.Waiting
                  [(Event.Offer {:value "chunk"})
                   (Event.Offer {:value "duplicate"})
                   Event.Stop
                   (Event.Offer {:value "late"})
                   Event.Close
                   Event.Settle
                   Event.Close
                   Event.Close])
 :happy (replay ReadState.Waiting
                [(Event.Offer {:value "chunk"})
                 (Event.Offer {:value "duplicate"})
                 Event.Settle
                 Event.Close])}
