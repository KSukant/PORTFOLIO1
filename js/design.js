/* What the design diagrams say. Names, routes, tables and limits are the ones in the code. All values are made up. */
(() => {
  const { el } = K, $ = (s) => document.querySelector(s);
  const S = {}, R = {};

  /* EROS ------------------------------------------------------------------ */
  S.eros = {
    lanes: [
      { name: 'Screens', nodes: [
        { id: 'patient', name: 'Patient', role: 'One tap, then the way and the time', does: 'Sends the place and the problem. No login needed: a guest is known by a cookie.', at: 'features/patient, features/sos' },
        { id: 'driver', name: 'Driver', role: 'Offer, road, report', does: 'Shows an offer for 30 seconds, then the road and the next step. Taps are kept when there is no signal.', at: 'features/driver' },
        { id: 'hospital', name: 'Hospital desk', role: 'Beds, doctors, arrivals', does: 'Answers a request within 30 seconds and shows what still has to be ready.', at: 'features/hospital' },
        { id: 'control', name: 'Control room', role: 'Every case, every alert', does: 'Watches all cases and can overrule a choice, with a reason.', at: 'features/control' }] },
      { name: 'In every tab', nodes: [
        { id: 'client', name: 'Typed client', role: 'Checks every answer', does: 'The one door to the server. Zod checks each answer against the contract before a screen sees it.', at: 'shared/api/client.ts, contract.ts' },
        { id: 'queue', name: 'Waiting taps', role: 'Sent later, in order', does: 'Keeps the driver’s taps when the signal is gone. Each has its own id, so a repeat does no harm.', at: 'features/driver/hooks/queue.ts' },
        { id: 'live', name: 'Live events', role: 'Six kinds of news', does: 'Tells every open screen what changed: case, offer, position, hospital, alert.', at: 'shared/api/hooks/use-events.ts' }] },
      { name: 'The engine, in one tab', nodes: [
        { id: 'lock', name: 'Web Lock', role: 'One tab is in charge', does: 'Exactly one tab holds the lock and runs the engine. If it closes, the browser gives the lock to the next one.', at: 'mock/server.ts' },
        { id: 'routes', name: 'Request handlers', role: 'Who may do this?', does: 'Check the role, the ownership and the limits before anything happens.', at: 'mock/handlers' },
        { id: 'engine', name: 'Engine', role: 'Runs once a second', does: 'Moves every open case to where it should be now. It works from times, not from counting, so a pause does no damage.', at: 'mock/engine/tick.ts' },
        { id: 'rules', name: 'Choose and match', role: 'Who goes, and why', does: 'First removes what cannot help, then takes the fastest. Several callers are matched together.', at: 'mock/engine/choose.ts, match.ts' }] },
      { name: 'Storage', nodes: [
        { id: 'store', name: 'IndexedDB', role: 'The whole state', does: 'Saved after every change, so a reload continues at the right point.', at: 'mock/host.ts' },
        { id: 'audit', name: 'Activity log', role: 'Only ever grows', does: 'Keeps every overruled choice, bed change and account change: who, when, before, after and why.', at: 'mock/engine/audit.ts' },
        { id: 'server', plan: true, name: 'Server, planned', role: 'FastAPI, PostgreSQL', does: 'Will take the place of the engine tab behind the same contract. Today it is only a skeleton.', at: 'backend/app' }] },
    ],
    links: [['client', 'server']],
    flows: [
      { name: 'Someone calls for help', end: 'One tap, and four screens know the same thing.', steps: [
        { from: 'patient', to: 'client', chip: 'POST /cases', title: 'One tap', text: 'The phone sends the place, the problem and an id of its own.' },
        { from: 'client', to: 'routes', chip: 'place, type, id', title: 'Allowed?', text: 'Inside the area? Not locked for fake calls? Not sent already?' },
        { from: 'routes', to: 'engine', chip: 'new case', title: 'A case begins', text: 'The engine picks it up within a second.' },
        { from: 'engine', to: 'rules', chip: 'who can go?', title: 'Choose', text: 'Off duty, old position, wrong type or busy: out. The nearest of the rest goes.' },
        { from: 'engine', to: 'store', chip: 'save', title: 'Save', text: 'State first, then the news.' },
        { from: 'engine', to: 'live', chip: 'case.updated', title: 'Tell everyone', text: 'One event, sent once.' },
        { from: 'live', to: ['patient', 'driver', 'hospital', 'control'], chip: 'new case', title: 'Four screens change', text: 'The driver and the hospital each get 30 seconds to answer.' }] },
      { name: 'The driver loses signal', end: 'No tap is lost, and none counts twice.', steps: [
        { from: 'driver', to: 'queue', chip: 'reached, 10:42', title: 'The tap is kept', text: 'Saved on the phone with its own id and its real time.' },
        { from: 'queue', to: 'client', chip: 'waiting taps', title: 'Signal is back', text: 'Everything goes out strictly in the order it was tapped.' },
        { from: 'client', to: 'routes', chip: 'POST /cases/:id/status', title: 'Seen before?', text: 'A repeated id is ignored.' },
        { from: 'routes', to: 'engine', chip: 'reached', title: 'The case moves on', text: 'With the time of the tap, not of the signal.' },
        { from: 'engine', to: 'live', chip: 'case.updated', title: 'News', text: 'As if the signal had never been gone.' },
        { from: 'live', to: ['patient', 'hospital', 'control'], chip: 'crew is here', title: 'The others see it', text: 'Hospital and family are up to date again.' }] },
      { name: 'The engine’s tab is closed', end: 'The case continues where it was.', steps: [
        { from: 'engine', to: 'lock', chip: 'tab closed', off: ['engine', 'routes', 'rules'], title: 'The engine is gone', text: 'The browser frees the lock by itself.' },
        { from: 'lock', to: 'client', chip: 'lock is free', title: 'The next tab takes over', text: 'It was already waiting in line.' },
        { from: 'client', to: 'store', chip: 'load the state', title: 'Read what was saved', text: 'Cases, beds and offers, as of the last change.' },
        { from: 'store', to: 'engine', chip: 'all open cases', on: ['engine', 'routes', 'rules'], title: 'The engine runs again', text: 'It compares the saved times with the clock and catches up.' },
        { from: 'engine', to: 'live', chip: 'case.updated', title: 'News', text: 'Every screen is told once more.' },
        { from: 'live', to: ['patient', 'driver', 'hospital', 'control'], chip: 'up to date', title: 'Nobody noticed', text: 'Requests that failed meanwhile were tried again.' }] },
      { name: 'Control overrules a choice', end: 'A person can always decide, and it is always written down.', steps: [
        { from: 'control', to: 'client', chip: 'POST …/override', title: 'Another hospital', text: 'With a written reason of at least five characters.' },
        { from: 'client', to: 'routes', chip: 'control only', title: 'Allowed?', text: 'Only the control room, only while the case is open.' },
        { from: 'routes', to: 'engine', chip: 'new hospital', title: 'Swap', text: 'The first bed is given back, the new hospital is asked.' },
        { from: 'engine', to: 'audit', chip: 'before, after, why', title: 'Write it down', text: 'The activity log only ever grows.' },
        { from: 'engine', to: 'live', chip: 'case.updated', title: 'News', text: 'With the reason in it.' },
        { from: 'live', to: ['driver', 'hospital', 'patient'], chip: 'new route', title: 'The route changes', text: 'The driver has to confirm the new hospital.' }] },
    ],
  };
  R.eros = {
    hint: 'These records live in the browser’s database today, and become tables on the server. Choose what happens and watch which of them change.',
    tables: [
      { id: 'cases', n: 0, cols: [['id', '-', 'key'], ['type', '-'], ['state', '-'], ['hospitalState', '-'], ['ambulanceId', '-'], ['hospitalId', '-']], why: 'One emergency from the call to the doctor. It has two states side by side, so a slow hospital never holds back the ambulance.', rule: 'The same clientRequestId always gives the same case' },
      { id: 'offers', n: 0, cols: [['id', '-', 'key'], ['caseId', '-'], ['target', '-'], ['expiresAt', '-'], ['answer', '-']], why: 'The question to one driver: will you take this?', rule: 'Ends by itself after 30 seconds' },
      { id: 'requests', n: 0, cols: [['id', '-', 'key'], ['caseId', '-'], ['hospitalId', '-'], ['expiresAt', '-'], ['answer', '-']], why: 'The question to one hospital: can you take them?', rule: 'A refusal needs a reason: no bed, no doctor, equipment' },
      { id: 'beds', n: 12, cols: [['id', 'h1-icu-6', 'key'], ['ward', 'icu'], ['state', 'free'], ['caseId', '-']], why: 'Each bed is one record. Free beds are counted from here and never stored as a number, so the count cannot be wrong.', rule: 'free, held or in_use' },
      { id: 'events', n: 0, cols: [['id', '-', 'key'], ['caseId', '-'], ['kind', '-'], ['by', '-']], why: 'The story of a case, line by line, as people read it.' },
      { id: 'audit', n: 0, cols: [['id', '-', 'key'], ['entityId', '-'], ['action', '-'], ['reason', '-']], why: 'Who overruled or changed something, with the value before and after.', rule: 'Lines are added, never changed' },
    ],
    links: [['offers', 'caseId', 'cases', 'id'], ['requests', 'caseId', 'cases', 'id'], ['beds', 'caseId', 'cases', 'id'], ['events', 'caseId', 'cases', 'id'], ['audit', 'entityId', 'cases', 'id'], ['requests', 'hospitalId', 'beds', 'id']],
    acts: [
      { name: 'A heart case comes in', end: 'Ambulance and hospital are asked at the same moment.', steps: [
        { title: 'The case is written', text: 'State: new. Nobody is chosen yet.', add: { cases: { id: 'c1', type: 'heart', state: 'new', hospitalState: 'idle' }, events: { id: 'e1', caseId: 'c1', kind: 'sos', by: 'Arjun' } } },
        { title: 'One driver is asked', text: 'Ambulance 07 has 30 seconds.', set: { 'cases.state': 'offered', 'cases.ambulanceId': '07' }, add: { offers: { id: 'o1', caseId: 'c1', target: '07', expiresAt: '10:40:30', answer: 'pending' } } },
        { title: 'One hospital is asked', text: 'It has a heart doctor and an ICU bed.', set: { 'cases.hospitalState': 'asking', 'cases.hospitalId': 'h1' }, add: { requests: { id: 'q1', caseId: 'c1', hospitalId: 'h1', expiresAt: '10:40:30', answer: 'pending' } } },
        { title: 'The driver accepts', text: 'The road and its time are saved with the case.', set: { 'offers.answer': 'accepted', 'cases.state': 'to_patient' }, add: { events: { id: 'e4', kind: 'accepted', by: 'Driver 07' } } },
        { title: 'The hospital accepts', text: 'A real bed is held. Free beds go down by one everywhere.', set: { 'requests.answer': 'accepted', 'beds.state': 'held', 'beds.caseId': 'c1', 'cases.hospitalState': 'held' }, add: { events: { id: 'e5', kind: 'bed', by: 'Coastline' } } }] },
      { name: 'The driver stays silent', end: 'The caller never has to call again.', steps: [
        { title: 'Ambulance 07 is asked', add: { cases: { id: 'c2', type: 'crash', state: 'offered', hospitalState: 'asking', ambulanceId: '07', hospitalId: 'h1' }, offers: { id: 'o2', caseId: 'c2', target: '07', expiresAt: '10:51:30', answer: 'pending' } } },
        { title: '30 seconds pass', no: true, text: 'The offer ends. This ambulance is not asked again for this case.', set: { 'offers.answer': 'expired', 'cases.state': 'finding_ambulance', 'cases.ambulanceId': '-' }, add: { events: { id: 'e2', caseId: 'c2', kind: 'silent', by: 'EROS' } } },
        { title: 'The next best is asked', text: 'In the same second.', set: { 'cases.state': 'offered', 'cases.ambulanceId': '12' }, add: { offers: { id: 'o3', caseId: 'c2', target: '12', expiresAt: '10:52:00', answer: 'pending' } } }] },
      { name: 'Control overrules', end: 'The first bed is free again before the second one is held.', steps: [
        { title: 'Running case', text: 'Coastline holds a bed.', add: { cases: { id: 'c3', type: 'heart', state: 'to_patient', hospitalState: 'held', ambulanceId: '07', hospitalId: 'h1' } }, set: { 'beds.state': 'held', 'beds.caseId': 'c3' } },
        { title: 'The bed is given back', set: { 'beds.state': 'free', 'beds.caseId': '-' } },
        { title: 'The new hospital is asked', set: { 'cases.hospitalId': 'h4', 'cases.hospitalState': 'asking' }, add: { requests: { id: 'q7', caseId: 'c3', hospitalId: 'h4', expiresAt: '11:03:30', answer: 'pending' } } },
        { title: 'It is written down twice', text: 'Once in the story of the case, once in the activity log with the reason.', add: { events: { id: 'e9', caseId: 'c3', kind: 'override', by: 'Control' }, audit: { id: 'l1', entityId: 'c3', action: 'override_hospital', reason: 'Family doctor is there' } } }] },
    ],
  };

  /* HyperMart ------------------------------------------------------------- */
  S.hyper = {
    lanes: [
      { name: 'Screens', nodes: [
        { id: 'shop', name: 'Shop', role: 'Browse, buy, follow', does: 'What the shopper sees. It shows prices but never decides them.', at: 'src/pages' },
        { id: 'staff', name: 'Staff workspaces', role: 'Seven, by role', does: 'Operations, warehouse, delivery, support, finance, admin. Each role sees its own work.', at: 'src/pages/portal, admin, warehouse' }] },
      { name: 'The door', nodes: [
        { id: 'guard', name: 'Guards', role: 'Limits, sign-in, forged requests', does: 'Counts requests per minute, refuses very large ones, and stops requests that another website tries to send in your name.', at: 'core/rate_limit.py, auth/csrf.py' },
        { id: 'api', name: 'API and permissions', role: '204 endpoints', does: 'Checks the shape of a request, then if this person may do it. Only then does a service start.', at: 'api/v1, auth/permissions.py' }] },
      { name: 'Services', nodes: [
        { id: 'checkout', name: 'Checkout', role: 'One order, all or nothing', does: 'Runs 16 steps in one transaction: address, prices, slot, stock, order, payment, log.', at: 'services/checkout_service.py' },
        { id: 'price', name: 'Pricing', role: 'Counts in paise', does: 'Works out every price again on the server. Whole numbers, so nothing is lost by rounding.', at: 'services/pricing_engine.py' },
        { id: 'stock', name: 'Stock', role: 'Reserve, pick, release', does: 'The only place that changes a stock number. Every change also writes a movement.', at: 'services/inventory_service.py' },
        { id: 'fulfil', name: 'Fulfilment', role: 'Pick, weigh, pack, check', does: 'Gives each task to one person and checks each step.', at: 'services/fulfilment_service.py' },
        { id: 'refund', name: 'Refunds', role: 'Prepare, approve, release', does: 'Three steps by different rights. The total can never be more than what was paid.', at: 'services/refund_service.py' }] },
      { name: 'Data and jobs', nodes: [
        { id: 'pg', name: 'PostgreSQL', role: '71 tables, the truth', does: 'Orders, stock and money. Rules like “stock is never below zero” stand in the database itself.', at: 'app/models' },
        { id: 'redis', name: 'Redis', role: 'Fast and short-lived', does: 'Sessions, request limits, live events and the job queue.', at: 'db/session.py, services/realtime_bus.py' },
        { id: 'worker', name: 'Worker', role: 'Ten timed jobs', does: 'Ends unpaid orders every minute, sends messages every ten seconds, retries failed refunds.', at: 'jobs/worker.py' },
        { id: 'pay', plan: true, name: 'Outside services', role: 'Stand-ins for now', does: 'Razorpay for payments, MSG91 for text messages, Resend for email. The connections are written, but run in test mode.', at: 'app/integrations' }] },
    ],
    links: [['worker', 'redis']],
    flows: [
      { name: 'Buy the last item', end: 'If any step fails, nothing at all is saved.', steps: [
        { from: 'shop', to: 'guard', chip: 'POST /checkout', title: 'Press Pay', text: 'With a key of its own, so pressing twice makes one order.' },
        { from: 'guard', to: 'api', chip: 'signed in', title: 'Let through', text: 'Not too many requests, and really from the shop.' },
        { from: 'api', to: 'checkout', chip: 'cart, address, slot', title: 'Start one transaction', text: 'From here on it is all or nothing.' },
        { from: 'checkout', to: 'price', chip: 'price again', title: 'Never trust the browser', text: 'Every price is worked out again on the server.' },
        { from: 'checkout', to: 'stock', chip: 'reserve 1', title: 'Lock, then look', text: 'The row is locked first and read after. The second buyer has to wait.' },
        { from: 'stock', to: 'pg', chip: 'reserved 0 → 1', title: 'Hold it for 15 minutes', text: 'The item is not sold yet, only held.' },
        { from: 'checkout', to: 'pg', chip: 'order, items, payment', title: 'Save everything together', text: 'Order, items, payment, history and log.' },
        { from: 'api', to: 'shop', chip: '201 order placed', title: 'Order placed', text: 'Now the shopper can pay.' }] },
      { name: 'The payment never arrives', end: 'Nobody has to notice, and nobody has to press anything.', steps: [
        { from: 'worker', to: 'pg', chip: 'older than 15 min?', title: 'Every minute', text: 'The worker looks for held orders without a payment.' },
        { from: 'pg', to: 'worker', chip: 'one order', title: 'Found one', text: 'Locked, so a late payment cannot slip in between.' },
        { from: 'worker', to: 'stock', chip: 'release 1', title: 'Give it back', text: 'The hold ends and the movement is written down.' },
        { from: 'stock', to: 'pg', chip: 'reserved 1 → 0', title: 'Back on the shelf', text: 'The order is cancelled with its reason: payment timeout.' }] },
      { name: 'A picker weighs the bag', end: 'Too light or too heavy: the server answers 422 and it is picked again.', steps: [
        { from: 'staff', to: 'guard', chip: 'POST …/weight', title: '1,900 g instead of 2,000 g', text: 'The picker types what the scale shows.' },
        { from: 'guard', to: 'api', chip: 'task.pick.complete', title: 'Own task only', text: 'Another picker’s task is refused.' },
        { from: 'api', to: 'fulfil', chip: '1900', title: 'Inside 10%?', text: 'Calculated in whole grams.' },
        { from: 'fulfil', to: 'pg', chip: 'weight, log', title: 'Saved with the line', text: 'The final price follows the real weight.' }] },
      { name: 'Everyone sees it live', end: 'The news holds no names and no phone numbers.', steps: [
        { from: 'fulfil', to: 'pg', chip: 'order is packed', title: 'First saved', text: 'News goes out only after the change is really in the database.' },
        { from: 'fulfil', to: 'redis', chip: 'publish hm:events', title: 'Then announced', text: 'A short message: which order, which state.' },
        { from: 'redis', to: 'api', chip: 'order is packed', title: 'Open connections listen', text: 'Each one passes on only what its owner may see.' },
        { from: 'api', to: ['shop', 'staff'], chip: 'live update', title: 'Both screens change', text: 'Over Server-Sent Events, without a reload.' }] },
      { name: 'Money goes back', end: 'Two people and one limit stand between an order and a wrong refund.', steps: [
        { from: 'staff', to: 'guard', chip: 'POST …/release', title: 'Finance releases', text: 'Support can ask for a refund, but not pay it out.' },
        { from: 'guard', to: 'api', chip: 'refund.release', title: 'Only the finance manager', text: 'Not even an administrator can be given this right.' },
        { from: 'api', to: 'refund', chip: 'REF code', title: 'Approved before?', text: 'It must be approved first, and by someone else if that rule is switched on.' },
        { from: 'refund', to: 'pg', chip: 'sum of refunds', title: 'Never more than paid', text: 'Refund and order are locked while the total is checked.' },
        { from: 'refund', to: 'pay', chip: 'refund', title: 'Money goes out', text: 'A stand-in for now. A failed try is repeated by the worker.' }] },
    ],
  };
  const O = 'HM-1042';
  R.hyper = {
    hint: 'Nine of the 71 tables, with real column names and made-up values. Choose what happens and watch the rows.',
    tables: [
      { id: 'stock_levels', n: 1, cols: [['sku_id', 'TOM-B-1KG', 'key'], ['on_hand', '1'], ['reserved', '0'], ['picked', '0'], ['version', '7']], why: 'How many there are, and how many are already promised. Free to sell = on hand, minus reserved, picked, packed and damaged.', rule: 'No number can go below zero: the database refuses it' },
      { id: 'stock_reservations', n: 0, cols: [['order_code', '-'], ['sku_id', '-'], ['qty', '-'], ['expires_at', '-'], ['released_at', '-']], why: 'A promise with an end time.', rule: '15 minutes for online payments' },
      { id: 'stock_movements', n: 40, cols: [['sku_id', '-'], ['from_state', '-'], ['to_state', '-'], ['reference_code', '-']], why: 'Every change of a stock number, so a missing item can be traced.' },
      { id: 'orders', n: 12, cols: [['order_code', '-', 'key'], ['status', '-'], ['payment_status', '-'], ['payable_paise', '-']], why: 'The order with its money in paise. The address is copied in, so a later move does not change an old order.', rule: '23 states, and only the allowed steps between them' },
      { id: 'order_items', n: 31, cols: [['order_id', '-'], ['sku_id', '-'], ['qty_ordered', '-'], ['unit_price_paise', '-']], why: 'What was bought, with the price of that moment.' },
      { id: 'payments', n: 12, cols: [['order_id', '-'], ['method', '-'], ['amount_paise', '-'], ['status', '-']], why: 'One line for each payment, with the number the payment service gave it.' },
      { id: 'order_status_history', n: 57, cols: [['order_id', '-'], ['from_status', '-'], ['to_status', '-'], ['actor_id', '-']], why: 'Who moved the order, when, and from where to where.' },
      { id: 'idempotency_keys', n: 9, cols: [['idempotency_key', '-', 'key'], ['request_hash', '-'], ['status_code', '-']], why: 'Remembers the answer to a request for 24 hours. The same key gets the same answer again.' },
      { id: 'audit_log', n: 88, cols: [['actor_id', '-'], ['action', '-'], ['entity_code', '-']], why: 'Every important action, for the day someone asks.' },
    ],
    links: [['stock_reservations', 'sku_id', 'stock_levels', 'sku_id'], ['stock_movements', 'sku_id', 'stock_levels', 'sku_id'], ['order_items', 'sku_id', 'stock_levels', 'sku_id'], ['stock_reservations', 'order_code', 'orders', 'order_code'], ['order_items', 'order_id', 'orders', 'order_code'], ['payments', 'order_id', 'orders', 'order_code'], ['order_status_history', 'order_id', 'orders', 'order_code'], ['audit_log', 'entity_code', 'orders', 'order_code']],
    acts: [
      { name: 'Buy the last one', end: 'Nine tables, one transaction: all of it is saved, or none of it.', steps: [
        { title: 'Seen this key before?', text: 'No, so this is a new order.', read: ['idempotency_keys'] },
        { title: 'Lock the stock row', text: 'From now on nobody else can read or change it.', lock: 'stock_levels' },
        { title: 'Hold one item', text: '1 on hand, 1 reserved: none left to sell.', set: { 'stock_levels.reserved': '1', 'stock_levels.version': '8' }, add: { stock_reservations: { order_code: O, sku_id: 'TOM-B-1KG', qty: '1', expires_at: '10:15' }, stock_movements: { sku_id: 'TOM-B-1KG', from_state: 'available', to_state: 'reserved', reference_code: O } } },
        { title: 'Write the order', text: 'The price is copied onto the item.', add: { orders: { order_code: O, status: 'placed', payment_status: 'initiated', payable_paise: '21400' }, order_items: { order_id: O, sku_id: 'TOM-B-1KG', qty_ordered: '1', unit_price_paise: '2900' } } },
        { title: 'History, payment, log', add: { order_status_history: { order_id: O, from_status: 'new', to_status: 'placed', actor_id: 'CUS-17' }, payments: { order_id: O, method: 'upi', amount_paise: '21400', status: 'initiated' }, audit_log: { actor_id: 'CUS-17', action: 'order.checkout', entity_code: O } } },
        { title: 'Remember the answer, let go', text: 'The transaction ends and the lock opens.', add: { idempotency_keys: { idempotency_key: '8f2c…', request_hash: 'a91e…', status_code: '201' } }, free: 'stock_levels' }] },
      { name: 'Two people, one item', end: 'One order, one clear “sold out”. Nobody paid for nothing.', steps: [
        { who: 'Buyer 1', title: 'Locks the row', lock: 'stock_levels' },
        { who: 'Buyer 2', title: 'Wants the same row, waits', text: 'PostgreSQL makes the second one stand in line.', read: ['stock_levels'] },
        { who: 'Buyer 1', title: 'Reads 1 free, holds it', set: { 'stock_levels.reserved': '1', 'stock_levels.version': '8' }, add: { stock_reservations: { order_code: O, sku_id: 'TOM-B-1KG', qty: '1', expires_at: '10:15' } } },
        { who: 'Buyer 1', title: 'Order saved, lock opens', add: { orders: { order_code: O, status: 'placed', payment_status: 'initiated', payable_paise: '21400' } }, free: 'stock_levels' },
        { who: 'Buyer 2', title: 'Gets the lock, reads 0 free', lock: 'stock_levels' },
        { who: 'Buyer 2', no: true, title: '409 OUT_OF_STOCK', text: 'Everything this request did is undone. No order, no payment.', free: 'stock_levels' }] },
      { name: 'The payment never arrives', end: 'Done by the worker, which looks once a minute.', steps: [
        { title: 'An order waits for its money', add: { orders: { order_code: O, status: 'placed', payment_status: 'initiated', payable_paise: '21400' }, stock_reservations: { order_code: O, sku_id: 'TOM-B-1KG', qty: '1', expires_at: '10:15' }, payments: { order_id: O, method: 'upi', amount_paise: '21400', status: 'initiated' } }, set: { 'stock_levels.reserved': '1' } },
        { title: '10:15, time is up', text: 'The order row is locked, and checked once more for a late payment.', lock: 'orders' },
        { title: 'The hold ends', set: { 'stock_reservations.released_at': '10:15', 'stock_levels.reserved': '0', 'stock_levels.version': '9' }, add: { stock_movements: { sku_id: 'TOM-B-1KG', from_state: 'reserved', to_state: 'available', reference_code: O } } },
        { title: 'The order is cancelled', text: 'Reason: payment_timeout.', set: { 'orders.status': 'cancelled', 'orders.payment_status': 'failed', 'payments.status': 'failed' }, add: { order_status_history: { order_id: O, from_status: 'placed', to_status: 'cancelled', actor_id: 'system' } }, free: 'orders' }] },
      { name: 'Pay is pressed twice', end: 'Two presses, one order.', steps: [
        { title: 'The first press made an order', add: { orders: { order_code: O, status: 'placed', payment_status: 'initiated', payable_paise: '21400' }, idempotency_keys: { idempotency_key: '8f2c…', request_hash: 'a91e…', status_code: '201' } } },
        { title: 'The second press, same key', text: 'Found. The saved answer is sent again.', read: ['idempotency_keys'] },
        { title: 'Nothing else is touched', text: 'The same key with another cart is refused with an error.', read: ['orders'] }] },
    ],
  };

  /* AyurTrace -------------------------------------------------------------- */
  S.res = {
    lanes: [
      { name: 'Collect', nodes: [
        { id: 'sniff', name: 'Live sniffer', role: 'Open connections', does: 'Reads the open connections of the computer and the program behind each one, and turns them into 41 numbers.', at: 'src/realtime/live_sniffer.py' },
        { id: 'flows', name: 'Flow data', role: 'NF-ToN-IoT-V2', does: '13.1 million flows with labels. They train the model and feed the tests.', at: 'src/data/netflow_loader.py' },
        { id: 'logs', name: 'Host logs', role: 'DARPA CADETS', does: 'Processes, files, sockets and events from the audit logs of a whole computer.', at: 'src/data/cadets_parser.py' }] },
      { name: 'Detect', nodes: [
        { id: 'graph', name: 'Graph builder', role: 'Four kinds of points', does: 'Joins the flow with its socket, its program and the files.', at: 'src/data/graph_builder.py' },
        { id: 'gat', name: 'Graph network', role: 'Two attention layers', does: 'Gives ten certainties, and 64 numbers that describe the flow.', at: 'src/models/hetero_gat.py' },
        { id: 'check', name: 'Second check', role: 'Distance to each kind', does: 'Compares the 64 numbers with the centre of the answered attack and with normal traffic.', at: 'src/models/penultimate_verifier.py' },
        { id: 'why', name: 'Reasons', role: 'Number × slope', does: 'Names the four numbers that moved the answer most.', at: 'src/explainability/xai_explainer.py' }] },
      { name: 'Act and show', nodes: [
        { id: 'sdn', name: 'Rule writer', role: 'OpenFlow 1.3', does: 'Writes the rule that drops the attacker, sends it to a controller if there is one, and keeps the list of blocks.', at: 'src/remediation/sdn_controller.py' },
        { id: 'api', name: 'Server', role: 'FastAPI, WebSocket', does: 'Runs the whole chain for each flow and sends the result out at once.', at: 'src/api/server.py' },
        { id: 'dash', name: 'Dashboard', role: 'Live graph and feed', does: 'Shows graph, reasons, feed and blocks. Test attacks can be sent in from here.', at: 'web/app.js' }] },
      { name: 'Learn together', nodes: [
        { id: 'sites', name: 'Three sites', role: 'Own data, own copy', does: 'Head office, cloud and branch. Each one changes its own copy of the model.', at: 'src/federated/client_node.py' },
        { id: 'masks', name: 'Secret numbers', role: 'One adds, one subtracts', does: 'Hides each update behind masks that cancel out in the sum.', at: 'src/federated/secagg.py' },
        { id: 'proof', name: 'Proof check', role: 'Size below 15', does: 'Checks the stated size of an update before it may count.', at: 'src/federated/zk_verifier.py' },
        { id: 'sum', name: 'Blind server', role: 'Adds up', does: 'Adds the locked updates and sends the average back as the new model.', at: 'src/federated/coordinator.py' }] },
    ],
    flows: [
      { name: 'Ransomware arrives', end: 'Named, checked, explained and blocked, in one go.', steps: [
        { from: 'sniff', to: 'graph', chip: '41 numbers', title: 'A connection opens', text: 'With the program that opened it.' },
        { from: 'graph', to: 'gat', chip: 'graph', title: 'Four points, joined', text: 'Program, file, socket and flow.' },
        { from: 'gat', to: 'check', chip: 'ransomware, 99.9%', title: 'The model answers', text: 'Its last 64 numbers go along.' },
        { from: 'check', to: ['sdn', 'why'], chip: 'confirmed', title: 'Close to known ransomware', text: 'And far from normal traffic.' },
        { from: 'sdn', to: 'api', chip: 'actions=drop', title: 'The rule is written', text: 'Everything from this address to this port is dropped.' },
        { from: 'api', to: 'dash', chip: 'WebSocket', title: 'The dashboard shows it', text: 'With the reasons and the rule.' }] },
      { name: 'Normal traffic passes', end: 'No alarm and no rule.', steps: [
        { from: 'sniff', to: 'graph', chip: '41 numbers', title: 'A connection opens', text: 'A browser talks to a web server.' },
        { from: 'graph', to: 'gat', chip: 'graph', title: 'Same way in', text: 'Every flow takes it.' },
        { from: 'gat', to: 'check', chip: 'normal', title: 'The model answers', text: 'Normal traffic.' },
        { from: 'check', to: 'api', chip: 'allowed', title: 'It may pass', text: 'Reasons and rule are not needed.' },
        { from: 'api', to: 'dash', chip: 'WebSocket', title: 'A green line in the feed', text: 'And the counter goes up by one.' }] },
      { name: 'A learning round', end: 'Every site has the new model. No site showed its own.', steps: [
        { from: 'sites', to: 'masks', chip: 'new weights', title: 'Each site trains', text: 'On its own data.' },
        { from: 'masks', to: 'proof', chip: 'weights + mask', title: 'The masks go on', text: 'And the stated size goes along.' },
        { from: 'proof', to: 'sum', chip: 'size below 15', title: 'All three may count', text: 'Their size is about 0.004.' },
        { from: 'sum', to: 'gat', chip: 'average', title: 'The new model', text: 'The masks have cancelled out.' }] },
      { name: 'A poisoned update', end: 'The hacked site has no say in the new model.', steps: [
        { from: 'sites', to: 'masks', chip: 'broken weights', title: 'One site was hacked', text: 'Its weights are far off on purpose.' },
        { from: 'masks', to: 'proof', chip: 'size 4,305', title: 'The size gives it away', text: 'The limit is 15.' },
        { from: 'proof', to: 'sum', chip: 'two of three', title: 'Only the others go on', text: 'The poisoned update is dropped.' }] },
    ],
  };
  S.ayur = {
    lanes: [
      { name: 'Screens', nodes: [
        { id: 'farmer', name: 'Farmer’s form', role: 'Herb, weight, place', does: 'Fills in the position from the phone and shows the new batch number with its code.', at: 'pages/CollectionEvent.jsx' },
        { id: 'lab', name: 'Lab form', role: 'Tests and steps', does: 'Finds a batch by number or camera and adds results or a processing step.', at: 'pages/QualityTest.jsx' },
        { id: 'boss', name: 'Manager’s view', role: 'Volumes, tests, feedback', does: 'Adds up what the three tables hold.', at: 'pages/StakeholderDashboard.jsx' },
        { id: 'buyer', name: 'Public page', role: 'The way back, no login', does: 'Shows where a batch grew, how it was tested and each step after that.', at: 'pages/Provenance.jsx' }] },
      { name: 'Server', nodes: [
        { id: 'token', name: 'Token check', role: 'Who is asking?', does: 'Reads the signed token and the role in it. The public page does not pass through here.', at: 'authenticateToken()' },
        { id: 'api', name: 'Express API', role: '15 endpoints', does: 'Checks the role and the fields, then writes or reads.', at: 'backend/index.js' },
        { id: 'files', name: 'Photo folder', role: 'Pictures of the harvest', does: 'Photos are kept as files. The database only keeps their address.', at: 'backend/uploads' }] },
      { name: 'PostgreSQL', nodes: [
        { id: 'batch', name: 'batches', role: 'One row for each harvest', does: 'The centre of everything. Tests, steps, scans and feedback all point to a batch.', at: 'schema.sql' },
        { id: 'tests', name: 'quality_tests', role: 'What the lab found', does: 'Moisture, pesticide and identity, with the technician and the date.', at: 'schema.sql' },
        { id: 'steps', name: 'processing_steps', role: 'Drying, grinding, packing', does: 'Each step with the place, the person, the method and the times.', at: 'schema.sql' },
        { id: 'trig', name: 'Trigger', role: 'Runs by itself', does: 'After each insert, change or delete in the three tables, it copies the row into the log.', at: 'log_audit_event()' },
        { id: 'log', name: 'audit_logs', role: 'The history', does: 'The whole row as it was after each change.', at: 'schema.sql' }] },
    ],
    flows: [
      { name: 'A harvest is recorded', end: 'The app wrote one row. The database wrote the second.', steps: [
        { from: 'farmer', to: 'token', chip: 'POST /api/batches', title: 'Send the form', text: 'With the position from the phone.' },
        { from: 'token', to: 'api', chip: 'role: farmer', title: 'Allowed', text: 'Only a farmer or a manager may add a batch.' },
        { from: 'api', to: 'batch', chip: 'INSERT', title: 'One new row', text: 'Refused if the number already exists.' },
        { from: 'batch', to: 'trig', chip: 'after insert', title: 'The trigger fires', text: 'The app does not know about it.' },
        { from: 'trig', to: 'log', chip: 'whole row', title: 'Written into the log', text: 'As JSON, with the time.' }] },
      { name: 'The lab adds a result', end: 'The result and the new state are both in the log.', steps: [
        { from: 'lab', to: 'token', chip: 'POST …/quality-test', title: 'Scan and type', text: 'The batch is found by the code on the bag.' },
        { from: 'token', to: 'api', chip: 'role: lab', title: 'Allowed', text: 'A farmer cannot add a test.' },
        { from: 'api', to: ['tests', 'batch'], chip: 'INSERT, UPDATE', title: 'Two writes', text: 'The result is added and the batch moves to Quality Check.' },
        { from: 'tests', to: 'trig', chip: 'after insert', title: 'The trigger fires twice', text: 'Once for the test, once for the batch.' },
        { from: 'trig', to: 'log', chip: 'two rows', title: 'Written into the log', text: 'Nobody can forget to do it.' }] },
      { name: 'A buyer opens the page', end: 'Three tables become one story, without a login.', steps: [
        { from: 'buyer', to: 'api', chip: 'GET /api/provenance/:id', title: 'Open the code', text: 'No token is needed for this one.' },
        { from: 'api', to: ['batch', 'tests', 'steps'], chip: 'SELECT', title: 'Ask three tables', text: 'Sorted by date.' },
        { from: 'api', to: 'buyer', chip: 'timeline', title: 'One timeline', text: 'Harvest, tests and steps in order. The scan is counted too.' }] },
      { name: 'Someone changes the database', end: 'This is why the log is in the database and not in the app.', steps: [
        { from: 'batch', to: 'batch', chip: 'UPDATE', title: 'A weight is changed by hand', text: 'Directly in the database, past the app and its rules.' },
        { from: 'batch', to: 'trig', chip: 'after update', title: 'The trigger fires anyway', text: 'It does not matter where the change came from.' },
        { from: 'trig', to: 'log', chip: 'new weight', title: 'The change is visible', text: 'The old line stays above the new one.' }] },
    ],
  };
  const B = 'AYR2026120042';
  R.ayur = {
    hint: 'All seven tables, with real column names and made-up values. Choose what happens and watch the rows.',
    tables: [
      { id: 'batches', n: 3, cols: [['batch_id', '-', 'key'], ['herb_name', '-'], ['weight', '-'], ['farmer_id', '-'], ['status', '-']], why: 'One harvest. Its number stands on the pack, and everything else points to it.', rule: 'Collected, Quality Check, In Processing, Completed' },
      { id: 'quality_tests', n: 2, cols: [['batch_id', '-'], ['moisture_content', '-'], ['pesticide_result', '-'], ['overall_compliance', '-']], why: 'What the lab found, and who did the test.' },
      { id: 'processing_steps', n: 4, cols: [['batch_id', '-'], ['step_type', '-'], ['processed_by', '-'], ['output_weight', '-']], why: 'Drying, grinding, packing: who, where, how and how much is left.' },
      { id: 'audit_logs', n: 9, cols: [['table_name', '-'], ['record_id', '-'], ['action', '-'], ['new_data', '-']], why: 'Written by the trigger. The app has no code that writes here.' },
      { id: 'users', n: 5, cols: [['id', 'FRM-01', 'key'], ['role', 'farmer'], ['password_hash', '$2a$…']], why: 'Farmer, lab or manager. Passwords are stored as a bcrypt hash.' },
      { id: 'consumer_scans', n: 6, cols: [['batch_id', '-'], ['location', '-']], why: 'Counts how often a batch is looked up, and from where.' },
      { id: 'feedback', n: 1, cols: [['batch_id', '-'], ['rating', '-'], ['comment', '-']], why: 'What a buyer says about one batch. The farmer sees it as well.', rule: 'One to five stars' },
    ],
    links: [['quality_tests', 'batch_id', 'batches', 'batch_id'], ['processing_steps', 'batch_id', 'batches', 'batch_id'], ['consumer_scans', 'batch_id', 'batches', 'batch_id'], ['feedback', 'batch_id', 'batches', 'batch_id'], ['batches', 'farmer_id', 'users', 'id'], ['audit_logs', 'record_id', 'batches', 'batch_id']],
    acts: [
      { name: 'From field to pack', end: 'Four actions in the app, seven lines in the log.', steps: [
        { title: 'The farmer records a harvest', text: 'One row by the app, one by the trigger.', add: { batches: { batch_id: B, herb_name: 'Tulsi', weight: '42.5 kg', farmer_id: 'FRM-01', status: 'Collected' }, audit_logs: { table_name: 'batches', record_id: B, action: 'INSERT', new_data: '{weight: 42.5…}' } } },
        { title: 'The lab adds its result', add: { quality_tests: { batch_id: B, moisture_content: '9.1', pesticide_result: 'not-detected', overall_compliance: 'pass' }, audit_logs: { table_name: 'quality_tests', record_id: '3', action: 'INSERT', new_data: '{moisture: 9.1…}' } } },
        { title: 'The state moves on', add: { audit_logs: { table_name: 'batches', record_id: B, action: 'UPDATE', new_data: '{status: Quality…}' } }, set: { 'batches.status': 'Quality Check' } },
        { title: 'Drying', add: { processing_steps: { batch_id: B, step_type: 'Drying', processed_by: 'R. Nair', output_weight: '11.2 kg' }, audit_logs: { table_name: 'processing_steps', record_id: '5', action: 'INSERT', new_data: '{step: Drying…}' } } },
        { title: 'In processing', add: { audit_logs: { table_name: 'batches', record_id: B, action: 'UPDATE', new_data: '{status: In Pro…}' } }, set: { 'batches.status': 'In Processing' } },
        { title: 'Packed', add: { processing_steps: { batch_id: B, step_type: 'Packaging', processed_by: 'R. Nair', output_weight: '11.0 kg' }, audit_logs: { table_name: 'processing_steps', record_id: '6', action: 'INSERT', new_data: '{step: Packag…}' } } },
        { title: 'Completed', add: { audit_logs: { table_name: 'batches', record_id: B, action: 'UPDATE', new_data: '{status: Compl…}' } }, set: { 'batches.status': 'Completed' } }] },
      { name: 'A buyer scans the pack', end: 'Reading leaves the log alone. Only changes are written there.', steps: [
        { title: 'The page asks three tables', read: ['batches', 'quality_tests', 'processing_steps'], set: { 'batches.batch_id': B, 'batches.herb_name': 'Tulsi', 'batches.status': 'Completed' } },
        { title: 'The scan is counted', add: { consumer_scans: { batch_id: B, location: 'Coimbatore' } } },
        { title: 'The buyer leaves a comment', add: { feedback: { batch_id: B, rating: '5', comment: 'Fresh smell' } } }] },
      { name: 'A weight is changed later', end: 'Both weights are now in the log, one below the other.', steps: [
        { title: '42.5 kg becomes 50 kg', no: true, text: 'By hand, directly in the database.', set: { 'batches.batch_id': B, 'batches.herb_name': 'Tulsi', 'batches.weight': '50 kg', 'batches.status': 'Collected' } },
        { title: 'The trigger writes it down', add: { audit_logs: { table_name: 'batches', record_id: B, action: 'UPDATE', new_data: '{weight: 50…}' } } }] },
    ],
  };

  /* The life of an EROS case ------------------------------------------------ */
  function life(root) {
    const C = [
      ['new', 'Called', 'The call has arrived', 'The patient’s tap makes it. The engine picks it up within a second.', ['finding_ambulance', 'cancelled'], ['idle']],
      ['finding_ambulance', 'Looking', 'An ambulance is being chosen', 'If none can go, the control room gets an alert and the search goes on.', ['offered', 'cancelled'], ['idle', 'asking', 'held', 'confirmed']],
      ['offered', 'Asked', 'One driver has 30 seconds', 'Accept moves on. A no, or silence, goes back to looking, and this ambulance is not asked again.', ['to_patient', 'finding_ambulance', 'cancelled'], ['asking', 'held', 'confirmed']],
      ['to_patient', 'On the way', 'The ambulance is driving', 'The caller can still cancel. The control room can still send another one.', ['with_patient', 'cancelled'], ['asking', 'held', 'confirmed']],
      ['with_patient', 'With the patient', 'The crew has arrived', 'It cannot be cancelled any more. The driver can undo a wrong tap for 6 seconds.', ['to_hospital', 'to_patient'], ['held', 'confirmed']],
      ['to_hospital', 'To the hospital', 'Patient on board', 'If the hospital loses its bed now, another one is found and the route changes.', ['handed_over'], ['held', 'confirmed']],
      ['handed_over', 'At the gate', 'Arrived, not finished', 'The case ends only when the hospital confirms “Patient received”.', ['closed'], ['confirmed']],
      ['closed', 'Closed', 'With the doctor', 'The bed is in use and the ambulance is free again.', [], ['confirmed']],
      ['cancelled', 'Cancelled', 'The caller stopped it', 'A held bed is given back at once.', [], ['released']],
    ], H = [['idle', 'Not asked'], ['asking', 'Asked, 30 seconds'], ['held', 'Bed held'], ['confirmed', 'Bed and doctor ready'], ['released', 'Given back']];
    const cs = C.map(([id, name]) => el('button', { type: 'button', class: 'lf', 'data-id': id, 'aria-pressed': 'false', onclick: () => pick(id) }, el('b', { text: name }), el('code', { text: id.replace(/_/g, '_\u200b') }))), hs = H.map(([id, name]) => el('div', { class: 'lh', 'data-id': id }, el('b', { text: name }), el('code', { text: id.replace(/_/g, '_\u200b') }))), out = el('div', { class: 'lf-say', 'aria-live': 'polite' });
    root.append(el('p', { class: 'sys-hint', text: 'Two states run side by side. Press a state of the case to see where it can go next, and what the hospital can be doing meanwhile. A tenth state, proven fake, is only set by a person after a review.' }), el('h5', { text: 'The case' }), el('div', { class: 'lf-row' }, cs), el('h5', { text: 'The hospital, at the same time' }), el('div', { class: 'lh-row' }, hs), out);
    function pick(id) { const c = C.find((x) => x[0] === id); cs.forEach((b) => { const k = b.dataset.id; b.classList.toggle('on', k === id); b.classList.toggle('next', c[4].includes(k)); b.setAttribute('aria-pressed', String(k === id)); }); hs.forEach((h) => h.classList.toggle('on', c[5].includes(h.dataset.id))); out.replaceChildren(el('h5', { text: c[2] }), el('p', { text: c[3] }), el('p', { class: 'lf-next', text: c[4].length ? `Next: ${c[4].map((k) => C.find((x) => x[0] === k)[1].toLowerCase()).join(', or ')}.` : 'Nothing comes after this.' })); }
    pick('offered'); root.life = { pick };
  }

  document.querySelectorAll('[data-sys]').forEach((n) => System(n, S[n.dataset.sys]));
  document.querySelectorAll('[data-recs]').forEach((n) => Records(n, R[n.dataset.recs]));
  document.querySelectorAll('[data-life]').forEach(life);
  window.DESIGN = { S, R };
})();
