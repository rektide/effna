function contract(ending: boolean, effectNative: string[], effnaNative: string[]) {
  const shared = {
    id: ending ? 'notice-queue-end' : 'notice-queue-shutdown',
    outcome: { kind: 'success' as const, value: 'settled' },
    trace: [
      'offer:ada:true', 'offer:ben:pending', 'take:ada', 'offer:ben:true', 'offer:cy:pending',
      'close:true', 'offer:dee:false', 'held:in-flight=ada:delivered=:worker=false',
      ending ? 'offer:cy:still-pending' : 'offer:cy:false', 'delivery:release-ada', 'delivered:ada',
      ...(ending ? ['take:ben', 'delivered:ben', 'take:cy', 'delivered:cy', 'offer:cy:true'] : []),
      `receipts:${ending ? 3 : 1}`,
    ],
  };
  return { effect: { ...shared, native: effectNative }, effna: { ...shared, native: effnaNative } };
}

export const noticeQueueEnd = contract(true, ['Exit.Failure', 'Fail:Done'], ['Result.Err', 'TakeStop.Done']);
export const noticeQueueShutdown = contract(false, ['Exit.Failure', 'Interrupt:undefined'], ['Result.Err', 'TakeStop.Shutdown']);
