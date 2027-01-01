// Where Are We?: one place a line, then the roles people can be given there.
const TEXT = `
Airport: Pilot, Security officer, Passenger who is late, Duty-free cashier, Baggage handler, Flight attendant, Passport officer, Lost tourist, Sniffer dog handler, Cleaner
Aeroplane: Pilot, Co-pilot, Flight attendant, First-class passenger, Nervous flyer, Person in the middle seat, Parent with a crying baby, Air marshal, Kid kicking the seat, Person hogging the armrest
Beach: Lifeguard, Surfer, Ice cream seller, Sunburnt tourist, Kid building a sandcastle, Volleyball player, Metal detector hobbyist, Dog walker, Swimming teacher, Fisherman
Hospital: Surgeon, Nurse, Patient, Worried relative, Paramedic, Receptionist, Medical student, Cleaner, Person who googled their symptoms, Newborn baby
School: Head teacher, Maths teacher, Class clown, New student, Teacher's pet, Canteen worker, PE teacher, Caretaker, Substitute teacher, School nurse
University: Professor, First-year student, Student who never turns up, Librarian, Campus tour guide, PhD student, Exam supervisor, Exchange student, Café worker, Security guard
Supermarket: Cashier, Shelf stacker, Shoplifter, Person with too many items in the express lane, Butcher, Store manager, Toddler having a tantrum, Free sample person, Security guard, Trolley collector
Restaurant: Head chef, Waiter, Fussy customer, Food critic, Dishwasher, Couple on a first date, Bartender, Person celebrating a birthday, Health inspector, Host at the door
Cinema: Ticket seller, Popcorn maker, Usher, Person who talks through the film, Couple in the back row, Projectionist, Film critic, Parent with kids, Person sneaking in snacks, Cleaner
Theatre: Lead actor, Understudy, Director, Stagehand, Audience member, Costume designer, Person whose phone rings, Lighting technician, Critic, Usher
Zoo: Zookeeper, Vet, Lost child, Gift shop worker, Tour guide, School teacher on an excursion, Wildlife photographer, Penguin feeder, Ice cream seller, Escaped monkey
Farm: Farmer, Farmhand, Vet, Tractor driver, Sheepdog trainer, City kid on holiday, Scarecrow maker, Egg collector, Beekeeper, Cheese maker
Circus: Ringmaster, Clown, Acrobat, Lion tamer, Juggler, Magician, Popcorn seller, Audience volunteer, Knife thrower, Fire breather
Police station: Detective, Police officer, Suspect, Lawyer, Witness, Fingerprint expert, Person reporting a stolen bike, Police dog, Chief of police, Cell guard
Prison: Guard, New prisoner, Gang leader, Prison chef, Warden, Visitor, Lawyer, Prisoner planning an escape, Librarian, Prison barber
Bank: Teller, Bank robber, Security guard, Manager, Customer, Person applying for a loan, Cleaner, Armoured truck driver, Investor, Person who forgot their PIN
Hotel: Receptionist, Bellhop, Housekeeper, Celebrity guest, Business traveller, Honeymooner, Room service waiter, Hotel manager, Concierge, Guest locked out of their room
Cruise ship: Captain, Cabin cleaner, Entertainer, Buffet chef, Seasick passenger, Retired couple, Lifeguard, Casino dealer, Engine room worker, Stowaway
Pirate ship: Captain, First mate, Cook, Cabin boy, Parrot, Prisoner, Lookout in the crow's nest, Gunner, Sailor with scurvy, Treasure map owner
Submarine: Captain, Sonar operator, Cook, Navigator, Engineer, Torpedo officer, Doctor, Claustrophobic sailor, Radio operator, Scientist
Space station: Commander, Scientist, Engineer, Space tourist, Doctor, Mission specialist, Person fixing the toilet, Alien in disguise, Botanist, Radio operator
Train: Driver, Ticket inspector, Passenger without a ticket, Commuter, Snack trolley worker, Tourist, Sleeping passenger, Person on a loud phone call, Student, Busker
Train station: Station master, Commuter, Busker, Coffee seller, Lost tourist, Cleaner, Ticket inspector, Person running for a train, Newspaper seller, Pickpocket
Bus: Driver, Ticket inspector, School kid, Old person with shopping, Tourist, Commuter, Person eating smelly food, Sleeping passenger, Musician, Person who missed their stop
Petrol station: Cashier, Truck driver, Mechanic, Family on a road trip, Motorcyclist, Person buying snacks, Tanker driver, Taxi driver, Person with an empty tank, Night shift worker
Gym: Personal trainer, Bodybuilder, First-timer, Yoga teacher, Person taking selfies, Receptionist, Cleaner, Person who never wipes the machine, Boxer, Retired athlete
Swimming pool: Lifeguard, Swimming teacher, Olympic swimmer, Kid with armbands, Parent on a lounger, Person doing a belly flop, Pool cleaner, Water aerobics class member, Diver, Snack bar worker
Spa: Massage therapist, Receptionist, Bride-to-be, Stressed office worker, Yoga teacher, Person asleep with cucumber on their eyes, Nail technician, Towel folder, Celebrity, Owner
Library: Librarian, Student, Author, Person asleep on a book, Kid at story time, Person returning a book ten years late, Cleaner, Person whispering loudly, Researcher, Computer user
Museum: Curator, Security guard, Tour guide, School student, Art thief, Gift shop worker, Archaeologist, Tourist taking photos, Ticket seller, Restorer
Art gallery: Artist, Critic, Rich collector, Security guard, Tour guide, Student sketching, Person pretending to understand, Waiter with snacks, Auctioneer, Forger
Wedding: Bride, Groom, Best man, Bridesmaid, Photographer, Priest, Mother of the bride, Wedding crasher, DJ, Jealous ex
Funeral: Priest, Widow, Undertaker, Long-lost relative, Organist, Gravedigger, Lawyer with the will, Florist, Old friend, Person at the wrong funeral
Birthday party: Birthday person, Parent, Clown, Kid who ate too much cake, Uninvited guest, Magician, Neighbour complaining about noise, Photographer, Best friend, Grandparent
Nightclub: DJ, Bouncer, Bartender, Dancer, Person queuing for the toilet, Person in the VIP area, Cloakroom attendant, Person who lost their friends, Promoter, Cleaner
Casino: Dealer, Gambler, Card counter, Security guard, Bartender, Magician, High roller, Pit boss, Tourist, Slot machine addict
Football stadium: Striker, Goalkeeper, Referee, Coach, Superfan, Commentator, Hot dog seller, Mascot, Ball kid, Fan who ran onto the pitch
Concert: Lead singer, Drummer, Superfan, Security guard, Sound engineer, Backup dancer, Merch seller, Person filming everything, Roadie, Parent who was dragged along
Music festival: Headline act, Camper, Food truck owner, Volunteer, Person who lost their tent, Security guard, First aid worker, Hippie, DJ, Person covered in mud
Film set: Director, Lead actor, Stunt double, Camera operator, Make-up artist, Extra, Screenwriter, Producer, Runner getting coffee, Costume designer
TV studio: News presenter, Weather presenter, Camera operator, Guest, Producer, Make-up artist, Audience member, Comedian, Sound technician, Intern
Recording studio: Singer, Producer, Sound engineer, Guitarist, Rapper, Manager, Songwriter, Intern, Backing vocalist, Drummer
Ski resort: Ski instructor, Beginner, Snowboarder, Lift operator, Person with a broken leg, Rescue worker, Hot chocolate seller, Olympic skier, Snowplough driver, Chalet owner
Campsite: Park ranger, Scout leader, Scout, Hiker, Person scared of insects, Fisherman, Family in a caravan, Person telling ghost stories, Bear, Person who can't put up a tent
Theme park: Ride operator, Mascot, Kid too short to ride, Thrill-seeker, Person who feels sick, Ticket seller, Candy floss seller, Lost parent, Maintenance worker, Ghost train actor
Water park: Lifeguard, Slide operator, Kid, Parent, Person who lost their swimsuit, Ice cream seller, Ticket seller, First aid worker, Teenager jumping the queue, Lazy river regular
Aquarium: Diver, Dolphin trainer, Marine biologist, Kid tapping the glass, Tour guide, Gift shop worker, Penguin feeder, Couple on a date, Photographer, Tank cleaner
Ice rink: Figure skater, Hockey player, Beginner holding the wall, Skate hire worker, Coach, Zamboni driver, Couple on a date, Judge, Café worker, Kid pushing a plastic penguin
Bowling alley: Bowler, Person who only throws gutter balls, Shoe hire worker, Kid using bumpers, Mechanic, League champion, Snack bar worker, Birthday kid, Arcade player, Manager
Golf course: Professional golfer, Caddy, Groundskeeper, Beginner, Business person making a deal, Person looking for a ball, Golf cart driver, Instructor, Clubhouse waiter, Duck in the pond
Haunted house: Ghost, Vampire, Terrified visitor, Actor in a mask, Butler, Ghost hunter, Ticket seller, Person who isn't scared at all, Zombie, Estate agent
Castle: King, Queen, Knight, Jester, Cook, Guard, Prisoner in the dungeon, Princess, Blacksmith, Wizard
Medieval battlefield: Knight, Archer, King, Squire, Horse, Monk, Blacksmith, Coward, Messenger, Catapult operator
Ancient Rome: Emperor, Gladiator, Senator, Centurion, Chariot racer, Philosopher, Merchant, Lion, Baker, Poet
Ancient Egypt: Pharaoh, Pyramid builder, Mummy maker, Priest, Scribe, Camel driver, Snake charmer, Queen, Cat, Tomb robber
Wild West saloon: Sheriff, Outlaw, Bartender, Piano player, Cowboy, Gold miner, Card shark, Undertaker, Bounty hunter, Dancer
Viking longship: Chief, Rower, Shield maiden, Navigator, Cook, Warrior, Storyteller, Prisoner, Blacksmith, Seasick Viking
Restaurant kitchen: Head chef, Apprentice, Dishwasher, Pastry chef, Waiter, Health inspector, Delivery driver, Food critic in disguise, Sauce chef, Mouse
Bakery: Baker, Cashier, Cake decorator, Customer, Bride ordering a cake, Delivery driver, Apprentice, Person who only wants a sample, Café regular, Flour supplier
Coffee shop: Barista, Person writing a novel, Student, Couple on a first date, Regular customer, Manager, Person who wants the Wi-Fi password, Coffee snob, Cleaner, Business person
Ice cream parlour: Scooper, Kid who dropped their cone, Indecisive customer, Owner, Person with brain freeze, Parent, Flavour inventor, Dog waiting outside, Cashier, Person asking for ten samples
Fast food restaurant: Cashier, Burger flipper, Manager, Drive-through customer, Kid who wants a toy, Delivery rider, Teenager on their first job, Cleaner, Hungover customer, Mascot
Market: Fruit seller, Fishmonger, Haggling customer, Pickpocket, Tourist, Flower seller, Street musician, Cheese seller, Chef buying ingredients, Antique dealer
Shopping centre: Shop assistant, Security guard, Shopaholic, Teenager hanging out, Bored partner on a bench, Santa Claus, Lost child, Cleaner, Perfume sprayer, Window shopper
Toy shop: Owner, Excited kid, Overwhelmed parent, Cashier, Collector, Person in a bear costume, Shelf stacker, Grandparent, Toy designer, Kid who broke something
Clothes shop: Shop assistant, Fashion designer, Model, Person trying on everything, Cashier, Mannequin, Bored partner, Shoplifter, Tailor, Manager
Hair salon: Hairdresser, Apprentice sweeping up, Customer with a bad haircut, Bride, Receptionist, Person who tells their life story, Hair model, Colourist, Child scared of scissors, Owner
Tattoo parlour: Tattoo artist, First-timer, Person getting an ex's name covered, Piercer, Apprentice, Biker, Receptionist, Nervous friend, Celebrity, Person who fainted
Dentist's: Dentist, Dental nurse, Terrified patient, Receptionist, Kid with braces, Orthodontist, Person who never flosses, Person waiting, Toothpaste salesperson, Numb patient
Vet's: Vet, Nurse, Dog with a cone, Cat owner, Parrot, Receptionist, Farmer, Kid with a hamster, Snake owner, Trainee
Courtroom: Judge, Defence lawyer, Prosecutor, Jury member, Witness, Accused, Court artist, Security officer, Journalist, Victim
Office: Boss, Intern, IT support, Receptionist, Person who microwaves fish, Accountant, Cleaner, Person who replies all, New employee, Person looking for another job
Call centre: Operator, Supervisor, New employee, Angry caller, IT support, Trainer, Employee of the month, Person on a break, Cleaner, Scammer
Factory: Worker, Foreman, Safety inspector, Forklift driver, Owner, Union representative, Quality checker, Mechanic, Night shift worker, Robot
Construction site: Builder, Architect, Crane operator, Foreman, Electrician, Safety inspector, Plumber, Apprentice, Bricklayer, Neighbour complaining about noise
Mine: Miner, Foreman, Canary, Engineer, Truck driver, Geologist, Safety officer, Explosives expert, Owner, Lost tourist
Oil rig: Driller, Engineer, Helicopter pilot, Cook, Diver, Safety officer, Manager, Welder, Medic, Protester
Fire station: Firefighter, Chief, Driver, Trainee, Dalmatian, Cook, Person with a cat in a tree, Mechanic, Dispatcher, School visitor
Military base: General, New recruit, Drill sergeant, Cook, Lookout, Medic, Tank driver, Spy, Mechanic, Radio operator
Spy headquarters: Secret agent, Gadget inventor, Boss, Double agent, Code breaker, Receptionist, Analyst, Trainee, Master of disguise, Cleaner who knows too much
Science laboratory: Scientist, Lab assistant, Mad professor, Safety officer, Test subject, Student, Investor, Lab rat, Journalist, Cleaner who pressed a button
Antarctic research station: Scientist, Cook, Doctor, Pilot, Penguin expert, Mechanic, Radio operator, Documentary maker, Person who forgot their coat, Geologist
Jungle expedition: Explorer, Guide, Biologist, Photographer, Cook, Person bitten by something, Treasure hunter, Porter, Translator, Monkey stealing food
Safari: Guide, Driver, Photographer, Tourist, Poacher, Vet, Lion researcher, Person who got out of the jeep, Honeymooner, Park ranger
Desert island: Castaway, Ship's captain, Person talking to a coconut, Fisherman, Doctor, Treasure hunter, Person building a raft, Crab, Reality show contestant, Pilot who crashed
Mountain summit: Climber, Guide, Person out of oxygen, Photographer, Doctor, Record breaker, Rescue pilot, Person planting a flag, Cook, Mountain goat
Hot air balloon: Pilot, Tourist, Person afraid of heights, Photographer, Couple getting engaged, Birdwatcher, Journalist, Record breaker, Stowaway, Trainee pilot
Lighthouse: Keeper, Ship's captain, Painter, Tourist, Ghost, Bulb repair person, Seagull, Author seeking quiet, Historian, Coastguard
Harbour: Fisherman, Dock worker, Yacht owner, Customs officer, Ferry captain, Tourist, Seagull, Smuggler, Boat mechanic, Fish seller
Graveyard: Gravedigger, Mourner, Ghost, Priest, Florist, Goth teenager, Historian, Night watchman, Grave robber, Dog walker
Church: Priest, Bride, Organist, Choir singer, Bell ringer, Tourist, Person who fell asleep, Nun, Candle lighter, Person confessing
Monastery: Head monk, New monk, Gardener, Cook, Tourist, Monk who took a vow of silence, Beekeeper, Bell ringer, Pilgrim, Scholar
Kindergarten: Teacher, Kid who bites, Parent, Kid covered in paint, Helper, Kid who won't nap, Music teacher, Kid eating glue, Cook, Inspector
Retirement home: Nurse, Resident, Grandchild, Bingo caller, Chef, Resident planning an escape, Physiotherapist, Volunteer, Card game cheat, Doctor
Playground: Kid, Parent, Ice cream seller, Kid who won't share, Babysitter, Kid stuck on the climbing frame, Grandparent, Dog walker, Skateboarder, Council inspector
Scout camp: Scout leader, New scout, Cook, Homesick kid, Knot expert, Parent volunteer, Prankster, First aid officer, Canoe instructor, Kid who sells the most cookies
Christmas grotto: Santa Claus, Elf, Crying child, Photographer, Parent, Reindeer, Security guard, Gift wrapper, Grandparent, Teenager who is too cool for this
North Pole workshop: Santa Claus, Elf, Mrs Claus, Reindeer, Toy tester, Letter reader, Naughty list manager, Snowman, Sleigh mechanic, Gift wrapper
Comic convention: Superhero cosplayer, Comic artist, Voice actor, Collector, Security guard, Superfan, Confused parent, Stall owner, Journalist, Person whose costume broke
Video game arcade: High score holder, Kid out of coins, Owner, Dance machine expert, Mechanic, Birthday kid, Couple at the claw machine, Prize counter worker, Gamer, Cleaner
Escape room: Game master, Team leader, Person who finds every clue, Person who panics, Person who breaks things, Actor, Designer, Couple on a date, Boss on a team building day, Person who has done it before
Karaoke bar: Singer, Person who hogs the microphone, Shy person, Bartender, Owner, Backup singer, Person crying at a ballad, Bachelorette, Sound technician, Professional singer in disguise
Laundromat: Person with no clean clothes, Owner, Student, Person who lost a sock, Mechanic, Person folding neatly, Person reading a magazine, Cleaner, Person who shrank a jumper, Traveller
Post office: Counter worker, Delivery driver, Person sending a parcel, Stamp collector, Person in a long queue, Sorter, Manager, Person with a lost parcel, Child posting a letter to Santa, Security guard
Embassy: Ambassador, Security guard, Visa applicant, Spy, Translator, Receptionist, Journalist, Tourist who lost their passport, Chef, Protester
White House: President, First Lady, Secret Service agent, Chef, Press secretary, Journalist, Tourist, Speech writer, President's dog, Foreign leader
Royal palace: King, Queen, Butler, Royal guard, Prince, Cook, Corgi, Gardener, Tourist, Royal biographer
Time machine: Inventor, Assistant, Traveller from the future, Caveman, Historian, Journalist, Robot, Dog, Person who pressed the wrong button, Investor
Zombie apocalypse: Survivor, Zombie, Scientist looking for a cure, Soldier, Person hiding a bite, Shopkeeper, Radio operator, Lone wolf, Doctor, Kid with a baseball bat
Wizard school: Head teacher, First-year student, Potions teacher, Ghost, Groundskeeper, Talking portrait, Broomstick coach, Librarian, Prankster, Owl
Dragon's cave: Dragon, Knight, Princess who doesn't need saving, Treasure hunter, Wizard, Squire, Baby dragon, Goblin, Bard, Thief
Underwater city: Mermaid, King of the sea, Shark guard, Diver, Crab musician, Octopus chef, Lost sailor, Sea witch, Treasure keeper, Turtle taxi driver
Bouncy castle: Kid, Parent filming, Kid who lost their shoes, Owner, Kid who is too big, Birthday kid, Crying kid, Supervisor, Kid doing backflips, Uncle who joined in
Queue for the toilets: Person who is desperate, Person who let someone go first, Queue jumper, Cleaner, Parent with a child, Person doing their make-up, Person on the phone, Attendant, Person who forgot why they came, Person crying
`;
export const LOCATIONS = TEXT.trim().split('\n').map((line) => {
  const at = line.indexOf(':');
  return { name: line.slice(0, at), roles: line.slice(at + 1).split(',').map((x) => x.trim()) };
});
