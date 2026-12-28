// ---------------------------------------------------------------
// YOUR DETAILS: fill these in and they appear in the footer.
// Leave a value empty ('') to hide it.
// ---------------------------------------------------------------
const MAKER = {
  name: '',
  linkedin: '',   // e.g. 'https://www.linkedin.com/in/your-name'
  portfolio: ''   // e.g. 'https://your-site.com'
};

// Product rules, taken from the GearLend PRD
const RULES = {
  serviceFee: 0.10,       // paid by the renter
  approvalHours: 3,       // unanswered requests expire
  holdHours: 48,          // deposit auto-releases after return
  depositRate: 0.20,      // share of the gear's value, held not charged
  bands: {                // deposit deduction by damage level
    0: { name: 'No new damage', min: 0, max: 0 },
    1: { name: 'Minor scratches', min: 10, max: 20 },
    2: { name: 'Moderate damage', min: 30, max: 50 },
    3: { name: 'Severe damage', min: 100, max: 100 }
  }
};

// Dates are day offsets from today. WK is the coming Friday, so the
// demo always has a believable weekend, whenever someone opens it.
const TODAY = (() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); })();
const day = n => new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + n, 12);
const WK = ((5 - TODAY.getDay() + 7) % 7) || 7;

const SURFACES = [
  { id: 'snow', name: 'Snow' }, { id: 'ice', name: 'Ice' }, { id: 'court', name: 'Court and gym' },
  { id: 'field', name: 'Field and green' }, { id: 'water', name: 'Water' }, { id: 'trail', name: 'Trail and crag' }
];

const SPOTS = ['Marino Center lobby', 'Curry Student Center', 'Snell Library entrance', 'Cabot Center'];

const PEOPLE = {
  waverly: { name: 'Waverly Lin', short: 'Waverly', role: 'Graduate student', rating: 4.9, rentals: 6, color: '#23309b' },
  jason: { name: 'Jason Patel', short: 'Jason', role: 'Graduate student', rating: 4.8, rentals: 31, reply: '20 min', color: '#d4231c' },
  emily: { name: 'Dr. Emily Carter', short: 'Emily', role: 'Research scientist', rating: 5.0, rentals: 14, reply: '1 hr', color: '#6b3fa0' },
  michael: { name: 'Dr. Michael Brown', short: 'Michael', role: 'Associate professor', rating: 4.7, rentals: 9, reply: '2 hr', color: '#11687f' },
  preethi: { name: 'Preethi Rao', short: 'Preethi', role: 'Undergraduate student', rating: 4.9, rentals: 18, reply: '15 min', color: '#a34712' },
  outdoor: { name: 'Outdoor Adventure Club', short: 'The club', role: 'Student organization', rating: 4.8, rentals: 52, reply: '45 min', color: '#2f7440' }
};

const w = (a, b) => [WK + a, WK + b];
const LISTINGS = [
  { id: 'skis', gear: 'skis', surface: 'snow', title: 'All-mountain skis with bindings', size: '168 cm', cond: 'Very good', price: 18, value: 420, owner: 'jason', spot: 0, busy: [w(4, 6)], about: 'I upgraded this season, so these mostly sit in my closet. Edges sharpened in November. Bindings adjust to boot sole lengths from 270 to 330 mm. Boots not included.', review: ['Preethi Rao', 5, 'Edges were sharp and pickup took five minutes.'] },
  { id: 'skates', gear: 'skates', surface: 'ice', title: 'Figure skates, white leather', size: 'Women’s 8', cond: 'Good', price: 9, value: 110, owner: 'preethi', spot: 3, busy: [w(-3, -1)], about: 'Comfortable, broken-in skates with blade guards. Freshly sharpened. Great for a Frog Pond evening.', review: ['Waverly Lin', 5, 'True to size, and the blades had just been done.'] },
  { id: 'basketball', gear: 'basketball', surface: 'court', title: 'Indoor composite basketball', size: 'Size 7', cond: 'Very good', price: 3, value: 45, owner: 'jason', spot: 0, busy: [w(1, 1)], about: 'Proper indoor grip. Please keep it off asphalt. I will hand it over pumped up.', review: ['Dr. Michael Brown', 5, 'Good grip, ready to play.'] },
  { id: 'golf', gear: 'golf', surface: 'field', title: 'Golf clubs: driver and irons', size: 'Right hand, regular', cond: 'Like new', price: 24, value: 780, owner: 'emily', spot: 1, busy: [w(7, 9)], about: 'I only get out a few times a year. Includes a stand bag and a sleeve of balls. Please wipe the clubfaces before returning.', review: ['Jason Patel', 5, 'Beautiful set. Emily was easy to coordinate with.'] },
  { id: 'snowboard', gear: 'snowboard', surface: 'snow', title: 'Freestyle snowboard and bindings', size: '154 cm', cond: 'Good', price: 20, value: 380, owner: 'jason', spot: 0, busy: [w(0, 2)], about: 'Forgiving twin-tip board, good for learning. Bindings fit men’s 8 to 11 boots.', review: ['Preethi Rao', 4, 'A few top-sheet marks, all shown in the photos. Rode great.'] },
  { id: 'tennis', gear: 'tennis', surface: 'court', title: 'Tennis racket and a can of balls', size: 'Grip 4 3/8', cond: 'Very good', price: 7, value: 160, owner: 'michael', spot: 3, busy: [], about: 'Restrung in October. The can of balls is yours to keep.', review: ['Waverly Lin', 5, 'Fresh strings and new balls. Can’t complain.'] },
  { id: 'kayak', gear: 'kayak', surface: 'water', title: 'Touring kayak with paddle', size: '12 ft', cond: 'Good', price: 32, value: 890, owner: 'michael', spot: 3, busy: [w(-2, 0)], about: 'Stable and easy to steer. Life jacket and roof straps included. You will need a car with a rack.', review: ['Outdoor Adventure Club', 5, 'Everything needed for a day on the Charles.'] },
  { id: 'climb', gear: 'climb', surface: 'trail', title: 'Climbing kit: helmet, rope, hardware', size: 'Adjustable, one person', cond: 'Very good', price: 16, value: 260, owner: 'outdoor', spot: 1, busy: [w(1, 2)], about: 'Club-owned and inspected before every rental, with a log you can read at pickup. Message us if you need sets for a group.', review: ['Preethi Rao', 5, 'The inspection log made me feel a lot better about renting this.'] },
  { id: 'hockey', gear: 'hockey', surface: 'ice', title: 'Hockey stick and practice puck', size: 'Left, 75 flex', cond: 'Good', price: 6, value: 95, owner: 'preethi', spot: 3, busy: [], about: 'Freshly taped. Good for pickup games and stick time.', review: ['Jason Patel', 5, 'Quick reply, quick pickup.'] },
  { id: 'tent', gear: 'tent', surface: 'trail', title: 'Three-person tent with rainfly', size: '3 person', cond: 'Very good', price: 14, value: 240, owner: 'outdoor', spot: 1, busy: [w(5, 9)], about: 'Goes up in about ten minutes. Please return it dry, or let us know so we can air it out.', review: ['Dr. Michael Brown', 5, 'Dry through a full night of rain.'] },
  { id: 'bike', gear: 'bike', surface: 'trail', title: 'Hybrid bike with lock', size: 'Medium frame', cond: 'Good', price: 15, value: 460, owner: 'emily', spot: 2, busy: [w(-1, 0)], about: 'Tuned up in the fall. U-lock, lights and a helmet are included.', review: ['Waverly Lin', 4, 'Smooth ride. Seat post needs a firm twist.'] },
  { id: 'badminton', gear: 'badminton', surface: 'court', title: 'Badminton racket and shuttles', size: 'Standard', cond: 'Like new', price: 5, value: 70, owner: 'preethi', spot: 0, busy: [w(2, 3)], about: 'Light racket with six feather shuttles. A second racket is available if you ask.', review: ['Jason Patel', 5, 'Got the second racket too. Great evening.'] },
  { id: 'soccer', gear: 'soccer', surface: 'field', title: 'Match soccer ball', size: 'Size 5', cond: 'Good', price: 3, value: 40, owner: 'jason', spot: 0, busy: [], about: 'Holds air well. Pump included.', review: ['Preethi Rao', 5, 'Exactly what our intramural team needed.'] },
  { id: 'sup', gear: 'sup', surface: 'water', title: 'Inflatable paddleboard', size: '10 ft 6 in', cond: 'Very good', price: 26, value: 520, owner: 'michael', spot: 3, busy: [w(1, 3)], about: 'Packs into a backpack. Pump, leash and paddle are included.', review: ['Dr. Emily Carter', 5, 'Fits on the T, which surprised me.'] },
  { id: 'tabletennis', gear: 'tabletennis', surface: 'court', title: 'Table tennis pair and balls', size: 'Two bats', cond: 'Very good', price: 4, value: 55, owner: 'preethi', spot: 1, busy: [w(-4, -3)], about: 'Two decent bats and six balls in a case.', review: ['Dr. Michael Brown', 4, 'Good rubber, plenty of spin.'] },
  { id: 'yoga', gear: 'yoga', surface: 'court', title: 'Thick yoga mat with strap', size: '6 mm', cond: 'Like new', price: 3, value: 60, owner: 'emily', spot: 2, busy: [], about: 'Cleaned after every rental. The carry strap doubles as a stretching strap.', review: ['Waverly Lin', 5, 'Spotless.'] }
];

// Class survey, Spring 2025 (counts, from the PRD appendix)
const SURVEY = {
  renters: [['Quality', 7], ['Cost', 3], ['Availability', 3], ['Fit', 2]],
  lenders: [['Trust', 4], ['Damage', 3], ['Late returns', 2]]
};

const TOUR = [
  { do: 'Find skis for this weekend', why: 'On other peer-to-peer rental sites, you have to message the owner just to learn whether something is free. Here, every card shows its next seven days.' },
  { do: 'Pick dates and send a request', why: 'The deposit is shown as a hold, separate from what you pay. It scales with the gear’s value, so it actually covers a repair.' },
  { do: 'Switch sides and approve it', why: 'Lenders named trust as their top worry. They see who is asking before saying yes, and silence expires after 3 hours so renters aren’t stuck.' },
  { do: 'Log the condition at pickup', why: 'Three photos at handover give both people the same starting point. Without them, every damage claim is one word against another.' },
  { do: 'Return it and settle the deposit', why: 'An AI check points out what changed since pickup. A person always makes the call, and the renter can ask for a review.' }
];
