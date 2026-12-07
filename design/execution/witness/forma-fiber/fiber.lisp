(type Op
  (Tagged
    (Return {:value Int})
    (Abort {:message String})
    (Bind {:source Op :next (-> Int Op)})))

(type Stack
  (Tagged
    Empty
    (Then {:next (-> Int Op) :rest Stack})))

(: drive (-> Op Stack (Result Int String)))
(define drive [op stack]
  (match op
    (Bind {:source src :next k})
      (drive src (Stack.Then {:next k :rest stack}))
    (Return {:value n})
      (match stack
        Empty (Ok n)
        (Then {:next k :rest tail}) (drive (k n) tail))
    (Abort {:message m})
      (match stack
        Empty (Err m)
        (Then {:next k :rest tail}) (drive op tail))))

(: inc-op (-> Int Op))
(define inc-op [n] (Op.Return {:value (+ n 1)}))

[(drive (Op.Bind {:source (Op.Return {:value 20}) :next inc-op}) Stack.Empty)
 (drive (Op.Bind {:source (Op.Abort {:message "nope"}) :next inc-op}) Stack.Empty)]
