// One card a line: the word, then the five things you can't say.
const E = `
Pizza: cheese, Italy, slice, topping, oven
Dog: bark, pet, puppy, cat, walk
Cat: meow, pet, dog, kitten, whiskers
Birthday: cake, party, candles, born, present
Christmas: Santa, tree, December, presents, Jesus
Ice cream: cold, cone, dessert, scoop, vanilla
Beach: sand, sea, sun, waves, swim
Rain: water, wet, umbrella, clouds, weather
Snow: cold, white, winter, flakes, ski
School: teacher, learn, students, class, homework
Teacher: school, class, learn, student, homework
Doctor: hospital, sick, nurse, medicine, patient
Banana: yellow, fruit, monkey, peel, bunch
Apple: fruit, red, tree, iPhone, pie
Coffee: drink, morning, caffeine, beans, tea
Chocolate: sweet, cocoa, brown, bar, candy
Football: ball, kick, goal, team, sport
Basketball: hoop, bounce, NBA, tall, dunk
Swimming: water, pool, stroke, dive, float
Bicycle: wheels, pedal, ride, helmet, bike
Car: drive, wheels, road, vehicle, engine
Train: tracks, station, carriage, choo, railway
Aeroplane: fly, pilot, airport, wings, sky
Boat: water, sail, float, sea, ship
Elephant: trunk, big, grey, animal, tusks
Giraffe: neck, tall, Africa, spots, animal
Lion: king, mane, roar, jungle, cat
Monkey: banana, tree, animal, ape, swing
Penguin: bird, black, white, Antarctica, waddle
Snake: slither, poison, bite, hiss, reptile
Spider: web, legs, eight, insect, scared
Butterfly: caterpillar, wings, insect, flutter, colourful
Bee: honey, sting, buzz, hive, insect
Shark: teeth, fin, ocean, attack, Jaws
Dinosaur: extinct, big, T. rex, Jurassic, bones
Unicorn: horn, horse, magic, rainbow, myth
Dragon: fire, fly, scales, myth, breathe
Pirate: ship, treasure, patch, parrot, hook
Ghost: boo, scary, dead, white, haunted
Vampire: blood, fangs, Dracula, bite, garlic
Zombie: dead, brains, walk, bite, apocalypse
Witch: broom, spell, hat, potion, magic
Princess: king, castle, crown, Disney, prince
Superhero: cape, powers, save, Batman, villain
Robot: metal, machine, computer, android, beep
Moon: night, sky, space, round, full
Sun: hot, sky, yellow, bright, day
Rainbow: colours, rain, sky, arch, gold
Flower: petals, garden, rose, smell, plant
Tree: leaves, trunk, branch, wood, forest
Chair: sit, legs, table, seat, furniture
Bed: sleep, pillow, mattress, blanket, room
Pillow: head, bed, sleep, soft, fight
Shower: water, wash, bathroom, bath, clean
Toothbrush: teeth, paste, clean, mouth, dentist
Mirror: reflection, look, glass, yourself, wall
Umbrella: rain, wet, open, dry, hold
Shoes: feet, wear, laces, socks, walk
Hat: head, wear, cap, top, brim
Glasses: eyes, see, wear, read, lenses
Watch: time, wrist, wear, clock, look
Phone: call, text, ring, mobile, talk
Camera: photo, picture, take, snap, lens
Television: watch, remote, screen, show, programme
Computer: keyboard, screen, mouse, laptop, type
Book: read, pages, library, story, author
Pencil: write, draw, lead, pen, sharpen
Scissors: cut, paper, sharp, hair, rock
Money: cash, spend, bank, coins, rich
Kitchen: cook, food, room, oven, fridge
Fridge: cold, food, kitchen, door, freezer
Soup: hot, bowl, spoon, liquid, chicken
Bread: butter, toast, bake, loaf, slice
Egg: chicken, yolk, scramble, shell, Easter
Milk: cow, white, drink, cereal, dairy
Cheese: yellow, mouse, milk, cheddar, pizza
Burger: bun, meat, McDonald's, patty, chips
Chips: potato, salt, fry, fish, hot
Spaghetti: pasta, Italian, noodles, sauce, meatballs
Sushi: fish, rice, Japan, raw, roll
Popcorn: cinema, butter, corn, movie, pop
Carrot: orange, vegetable, rabbit, snowman, eyes
Watermelon: green, red, seeds, fruit, summer
Strawberry: red, fruit, cream, seeds, jam
Lemon: sour, yellow, fruit, citrus, juice
Orange: fruit, colour, juice, round, peel
Guitar: strings, play, music, rock, strum
Piano: keys, play, music, black, white
Drums: sticks, beat, band, hit, kit
Singing: voice, song, music, karaoke, microphone
Dancing: music, move, ballet, feet, floor
Painting: brush, art, picture, colours, canvas
Running: fast, race, legs, jog, marathon
Jumping: up, rope, legs, high, leap
Sleeping: bed, night, dream, tired, eyes
Crying: tears, sad, eyes, baby, weep
Laughing: funny, joke, ha ha, smile, giggle
Baby: small, cry, born, child, nappy
Grandma: old, mother, granny, family, knit
Wedding: bride, groom, marry, ring, dress
Hospital: doctor, nurse, sick, ambulance, patient
Zoo: animals, cage, visit, lion, keeper
Circus: clown, tent, elephant, acrobat, ring
Farm: animals, cow, tractor, barn, crops
Castle: king, queen, knight, moat, sand
Cinema: film, movie, popcorn, screen, watch
Supermarket: food, shop, buy, trolley, groceries
Library: books, quiet, borrow, read, shelves
Playground: swings, slide, kids, park, school
Police: crime, arrest, cop, officer, siren
Firefighter: fire, hose, truck, water, rescue
Astronaut: space, moon, rocket, NASA, suit
Clown: circus, nose, funny, makeup, balloon
Magician: trick, rabbit, hat, wand, cards
Chef: cook, food, kitchen, restaurant, hat
Farmer: animals, tractor, crops, cow, land
Queen: king, crown, royal, Elizabeth, throne
Snowman: carrot, cold, winter, build, nose
Campfire: marshmallow, tent, burn, wood, stories
Balloon: air, party, pop, float, helium
Kite: fly, wind, string, sky, beach
Ladder: climb, rungs, up, steps, high
Key: lock, door, open, car, house
Candle: light, wax, burn, wick, birthday
Clock: time, hands, tick, wall, hour
Door: open, close, handle, knock, room
Window: glass, look, open, see, wall
Bath: water, tub, wash, bubbles, shower
Soap: wash, clean, hands, bubbles, bar
Towel: dry, wet, bath, beach, shower
Toilet: bathroom, flush, paper, seat, pee
Sandwich: bread, lunch, filling, eat, slices
Cake: birthday, bake, sweet, icing, candles
Lollipop: stick, suck, sweet, lick, candy
Honey: bee, sweet, bear, sticky, pot
Cow: milk, moo, farm, beef, grass
Pig: pink, bacon, oink, mud, farm
Chicken: egg, bird, farm, nugget, road
Duck: quack, pond, bird, swim, bill
Horse: ride, gallop, saddle, race, mane
Rabbit: ears, hop, carrot, bunny, Easter
Mouse: cheese, small, cat, computer, squeak
Frog: green, jump, prince, pond, croak
Fish: swim, water, sea, gills, bowl
Octopus: eight, legs, sea, tentacles, ink
Crab: claws, sideways, beach, shell, pinch
Dolphin: swim, smart, ocean, jump, Flipper
Whale: big, ocean, sea, blow, mammal
Kangaroo: Australia, jump, pouch, joey, hop
Koala: Australia, tree, bear, eucalyptus, cute
Panda: black, white, China, bamboo, bear
Owl: night, wise, bird, hoot, Harry Potter
Bat: night, cave, vampire, hang, baseball
Santa Claus: Christmas, presents, red, reindeer, beard
Tooth fairy: money, pillow, lose, teeth, night
Easter egg: chocolate, hunt, bunny, hide, April
Halloween: costume, pumpkin, October, sweets, scary
Pumpkin: orange, Halloween, carve, pie, Cinderella
Spider-Man: web, Peter Parker, Marvel, red, climb
Batman: Robin, Joker, cape, Gotham, black
Harry Potter: wizard, Hogwarts, scar, magic, glasses
Mickey Mouse: Disney, ears, Minnie, cartoon, Walt
Barbie: doll, Ken, pink, blonde, toy
Lego: bricks, build, toy, step, Danish
Pokémon: Pikachu, catch, ball, cards, Ash
Minecraft: blocks, game, creeper, build, video
Facebook: Zuckerberg, friends, social, post, like
YouTube: video, watch, channel, subscribe, Google
Google: search, internet, look up, website, engine
McDonald's: burger, fries, Ronald, Big Mac, nuggets
`;
const M = `
Alarm clock: wake, morning, ring, snooze, time
Traffic jam: cars, stuck, road, slow, rush hour
Selfie: photo, yourself, phone, camera, stick
Karaoke: sing, microphone, song, Japan, lyrics
Sunburn: red, sun, skin, lotion, hot
Hangry: food, mad, eat, mood, empty
Sneeze: nose, bless, tissue, cold, achoo
Hiccups: breath, water, scare, noise, drink
Tattoo: ink, skin, needle, permanent, arm
Blind date: meet, romantic, stranger, dinner, set up
Honeymoon: wedding, holiday, couple, married, trip
Passport: travel, country, photo, airport, stamp
Jet lag: tired, time, fly, travel, zone
Suitcase: pack, travel, clothes, wheels, holiday
Volcano: lava, erupt, mountain, hot, explode
Earthquake: shake, ground, Richter, move, disaster
Desert: sand, hot, dry, camel, Sahara
Waterfall: river, Niagara, cliff, drop, splash
Jungle: trees, animals, Tarzan, rainforest, Book
Camping: tent, outdoors, fire, sleep, woods
Skydiving: parachute, plane, jump, fall, air
Bowling: pins, ball, strike, lane, shoes
Golf: club, hole, ball, Tiger Woods, green
Tennis: racket, net, ball, Wimbledon, serve
Chess: king, queen, board, checkmate, pawn
Monopoly: board, money, property, hotel, jail
Poker: cards, chips, bluff, hand, casino
Las Vegas: casino, gamble, Nevada, strip, Elvis
Hollywood: movies, Los Angeles, stars, sign, actors
New York: city, apple, Statue of Liberty, America, Times Square
Paris: France, Eiffel Tower, city, love, croissant
London: England, Big Ben, city, Thames, queen
Egypt: pyramids, pharaoh, Cairo, Nile, mummy
Australia: kangaroo, Sydney, down under, koala, country
Japan: sushi, Tokyo, anime, country, Asia
Statue of Liberty: New York, torch, green, France, crown
Eiffel Tower: Paris, France, tall, metal, landmark
Titanic: ship, iceberg, sink, Leonardo DiCaprio, Jack
Star Wars: Darth Vader, Jedi, Luke, lightsaber, space
Jurassic Park: dinosaurs, Spielberg, island, film, T. rex
Frozen: Elsa, Anna, Let It Go, Disney, snow
The Lion King: Simba, Disney, Mufasa, Africa, Hakuna Matata
Shrek: green, ogre, Donkey, Fiona, swamp
Toy Story: Woody, Buzz, Pixar, Andy, film
James Bond: 007, spy, martini, Aston Martin, Daniel Craig
Friends: Ross, Rachel, Joey, show, coffee
The Simpsons: Homer, Bart, yellow, Springfield, cartoon
Game of Thrones: dragons, Jon Snow, winter, HBO, throne
SpongeBob SquarePants: yellow, pineapple, Patrick, sea, cartoon
Beyoncé: singer, Jay-Z, Destiny's Child, Single Ladies, queen
Michael Jackson: Thriller, moonwalk, pop, glove, king
Elvis Presley: king, rock, Graceland, sing, hips
Taylor Swift: singer, Eras, Shake It Off, blonde, songs
Albert Einstein: scientist, relativity, hair, genius, physics
Cleopatra: Egypt, queen, snake, pharaoh, Caesar
Leonardo da Vinci: Mona Lisa, painter, Italian, artist, inventor
Mona Lisa: painting, smile, da Vinci, Louvre, art
Shakespeare: Romeo, writer, plays, Hamlet, English
Romeo and Juliet: love, Shakespeare, die, balcony, play
Cinderella: slipper, pumpkin, stepsisters, ball, midnight
Snow White: dwarfs, apple, mirror, seven, Disney
Sherlock Holmes: detective, Watson, London, mystery, pipe
Dracula: vampire, blood, Transylvania, count, fangs
Peter Pan: fly, Neverland, Hook, Tinker Bell, grow up
Robin Hood: steal, rich, poor, arrow, Sherwood
Microwave: heat, food, kitchen, beep, oven
Vacuum cleaner: floor, suck, dust, carpet, Hoover
Washing machine: clothes, clean, spin, laundry, soap
Hairdryer: wet, blow, hot, style, head
Lawnmower: grass, cut, garden, push, engine
Lighthouse: sea, ship, beam, coast, tower
Skyscraper: tall, building, city, floors, high
Escalator: stairs, moving, up, shop, step
Elevator: up, lift, floor, buttons, building
Helicopter: fly, blades, pilot, sky, chopper
Submarine: underwater, yellow, ship, navy, periscope
Motorbike: two wheels, ride, helmet, Harley, engine
Ambulance: hospital, siren, emergency, sick, vehicle
Taxi: cab, drive, fare, yellow, Uber
Seat belt: car, safe, buckle, wear, strap
Petrol: car, fill, fuel, gas, station
Roundabout: traffic, circle, road, car, turn
Compass: north, direction, point, navigate, map
Binoculars: see, far, eyes, birds, look
Telescope: stars, see, space, far, lens
Microscope: small, science, lens, see, lab
Magnet: metal, stick, attract, fridge, pole
Battery: power, charge, phone, AA, energy
Headphones: music, ears, listen, sound, wear
Calculator: maths, numbers, add, sums, buttons
Dictionary: words, meaning, book, definition, spell
Newspaper: read, news, print, daily, journalist
Diary: write, secret, book, dear, day
Homework: school, teacher, study, dog, after
Exam: test, study, school, pass, fail
Graduation: university, cap, gown, degree, finish
Detention: school, trouble, stay, teacher, punishment
Job interview: work, hire, questions, suit, CV
Boss: work, job, manager, charge, office
Meeting: work, people, talk, office, Zoom
Holiday: travel, relax, vacation, break, beach
Weekend: Saturday, Sunday, days, work, Friday
Barbecue: grill, meat, outside, cook, sausages
Picnic: blanket, basket, outside, food, park
Breakfast: morning, cereal, meal, eggs, first
Takeaway: food, deliver, order, restaurant, home
Curry: spicy, India, rice, hot, Thai
Taco: Mexican, shell, meat, Tuesday, food
Hot dog: sausage, bun, mustard, ketchup, stand
Pancake: flat, syrup, flip, breakfast, batter
Doughnut: hole, sweet, round, Homer, police
Marshmallow: fire, white, soft, toast, sweet
Peanut butter: jelly, spread, nuts, sandwich, jar
Ketchup: tomato, red, sauce, chips, bottle
Avocado: green, toast, guacamole, stone, millennial
Mushroom: fungus, pizza, grow, magic, toadstool
Onion: cry, layers, cut, vegetable, rings
Garlic: vampire, bread, smell, breath, clove
Chilli: hot, spicy, pepper, red, burn
Smoothie: blend, fruit, drink, healthy, banana
Chewing gum: bubble, blow, mint, chew, shoe
Toast: bread, butter, breakfast, brown, burn
Leftovers: food, yesterday, fridge, eat, extra
Allergy: peanuts, sneeze, react, pollen, cat
Headache: pain, tablet, hurt, migraine, aspirin
Dentist: teeth, drill, mouth, clean, cavity
Vaccination: needle, doctor, arm, flu, disease
Skeleton: bones, body, Halloween, skull, inside
Brain: think, head, smart, zombie, organ
Heart: love, beat, blood, organ, red
Moustache: lip, hair, shave, face, beard
Haircut: scissors, barber, short, salon, style
Make-up: face, lipstick, wear, beauty, mascara
Perfume: smell, spray, bottle, scent, wear
Bikini: swim, beach, two, wear, top
Pyjamas: bed, sleep, wear, night, clothes
High heels: shoes, tall, women, wear, feet
Wallet: money, cards, pocket, leather, lose
Ring: finger, wedding, gold, diamond, wear
Diamond: ring, expensive, girl, stone, hard
Treasure: pirate, map, gold, chest, buried
Trophy: win, gold, cup, sport, first
Olympics: sport, rings, gold, four, games
World Cup: football, FIFA, countries, four, trophy
Marathon: run, long, race, miles, 42
Yoga: stretch, mat, pose, breathe, dog
Gym: exercise, weights, work out, treadmill, muscles
Surfing: wave, board, beach, ocean, stand
Skiing: snow, mountain, poles, slope, cold
Skateboard: wheels, Tony Hawk, trick, ride, ramp
Trampoline: jump, bounce, garden, spring, high
Roller coaster: ride, theme park, loop, scream, fast
Fireworks: explode, sky, New Year, colours, bang
New Year's Eve: midnight, countdown, December, party, resolution
Valentine's Day: love, February, hearts, roses, card
April Fools' Day: joke, prank, first, trick, month
Friday the 13th: unlucky, Jason, day, superstition, number
Secret: tell, know, whisper, keep, nobody
Nightmare: dream, sleep, bad, scary, wake
Prank: joke, trick, April, funny, fool
Lie: truth, tell, Pinocchio, false, honest
Gossip: talk, rumour, people, secret, spread
Crush: like, love, secret, person, feelings
Divorce: marriage, split, lawyer, end, couple
Twins: two, same, born, identical, siblings
Neighbour: next door, live, house, street, fence
Burglar: steal, house, break in, thief, night
Prison: jail, criminal, bars, cell, lock
Detective: clues, solve, crime, mystery, Sherlock
Spy: secret, James Bond, undercover, agent, watch
Ninja: Japan, black, stealth, turtle, sword
Knight: armour, horse, sword, round table, castle
Cowboy: horse, hat, Western, lasso, cattle
Mermaid: fish, tail, Ariel, sea, woman
Genie: lamp, wishes, three, Aladdin, magic
Alien: space, UFO, planet, green, E.T.
Time machine: travel, past, future, DeLorean, Doctor Who
Black hole: space, gravity, star, suck, light
Gravity: fall, Newton, apple, pull, down
Rocket: space, launch, NASA, astronaut, countdown
Scarecrow: field, birds, straw, Oz, farmer
Snowball: throw, fight, cold, winter, round
Igloo: ice, house, Arctic, cold, build
Iceberg: Titanic, tip, cold, float, sea
Hurricane: wind, storm, weather, eye, names
Recycling: bin, green, paper, plastic, reuse
Password: computer, secret, log in, forgot, letters
Emoji: face, text, smile, phone, yellow
Hashtag: Twitter, symbol, number, trend, social
Wi-Fi: internet, connect, password, router, phone
Video game: play, console, controller, Xbox, Nintendo
Netflix: watch, stream, chill, series, films
Instagram: photos, app, followers, post, filter
Podcast: listen, talk, audio, episode, radio
Amazon: buy, online, Bezos, rainforest, deliver
Starbucks: coffee, green, latte, mermaid, cup
IKEA: Swedish, furniture, meatballs, flat, build
Nike: shoes, swoosh, just do it, sport, tick
Coca-Cola: drink, red, Pepsi, fizzy, can
KFC: chicken, Colonel, bucket, fried, Kentucky
Mario: Luigi, Nintendo, plumber, red, mushroom
Tetris: blocks, game, lines, fall, Russian
Babysitter: child, parents, look after, kids, night
Lifeguard: swim, pool, save, beach, drown
Hairdresser: cut, salon, scissors, style, job
Plumber: pipes, toilet, leak, water, Mario
Waiter: food, restaurant, order, tip, serve
Pilot: plane, fly, cockpit, airline, captain
Judge: court, law, gavel, guilty, wig
President: America, leader, vote, White House, country
Election: vote, politics, president, government, choose
Lottery: win, numbers, ticket, money, luck
Bargain: cheap, sale, price, buy, deal
Queue: wait, line, people, stand, British
Echo: sound, repeat, cave, voice, Amazon
Shadow: dark, light, follow, sun, Peter Pan
Invisible: see, hide, cloak, disappear, man
Left-handed: right, write, scissors, hand, side
Lucky charm: rabbit, clover, good, horseshoe, cereal
Tickle: laugh, feather, feet, touch, fingers
Snoring: sleep, noise, loud, nose, night
Yawn: tired, mouth, contagious, sleep, open
Whistle: blow, lips, referee, tune, sound
Applause: clap, hands, audience, show, end
Hug: arms, squeeze, hold, cuddle, love
High five: hand, slap, celebrate, up, palm
Handshake: greet, meet, grip, business, hello
Piggy bank: money, save, coins, break, pink
Jigsaw: puzzle, pieces, fit, picture, box
Origami: paper, fold, Japan, crane, art
Photobomb: picture, background, ruin, sneak, camera
Time capsule: bury, future, box, open, years
Treehouse: wood, climb, kids, build, high
Bubble wrap: pop, parcel, plastic, package, protect
Garden gnome: small, lawn, hat, beard, statue
Snow globe: shake, glass, souvenir, flakes, round
Lava lamp: sixties, blobs, light, glow, hippie
Rubber duck: bath, yellow, squeak, toy, float
Yo-yo: string, up, down, toy, trick
Hide and seek: count, find, game, ready, kids
Musical chairs: sit, stop, party, game, seat
Tug of war: rope, pull, team, strong, game
Truth or dare: game, question, party, kiss, choose
Pillow fight: feathers, hit, bed, sleepover, soft
Food fight: throw, canteen, mess, school, pie
First kiss: lips, romance, nervous, mouth, never
Bad hair day: messy, frizzy, brush, look, hat
Stage fright: nervous, audience, perform, scared, speech
Road trip: car, drive, journey, music, travel
`;
const H = `
Irony: opposite, Alanis, rain, sarcasm, expect
Procrastination: later, delay, put off, work, lazy
Nostalgia: past, memories, old, remember, childhood
Karma: bad, good, comes around, Buddhism, deserve
Déjà vu: again, feeling, French, before, happened
Jealousy: green, envy, want, partner, feeling
Freedom: free, prison, Braveheart, rights, choose
Democracy: vote, government, people, election, country
Inflation: prices, money, rise, economy, cost
Evolution: Darwin, monkey, change, species, survive
Photosynthesis: plants, sun, light, green, carbon
Global warming: climate, temperature, ice, planet, heat
Renaissance: Italy, art, period, rebirth, da Vinci
Industrial Revolution: factories, steam, machines, Britain, history
Cold War: Russia, America, nuclear, Soviet, spies
Berlin Wall: Germany, east, west, fall, 1989
Moon landing: Neil Armstrong, 1969, Apollo, space, step
Big Bang: universe, start, theory, explosion, space
Stonehenge: rocks, England, circle, druids, old
Pompeii: Vesuvius, volcano, ash, Rome, buried
Machu Picchu: Peru, Inca, mountain, ruins, llama
Great Barrier Reef: Australia, coral, fish, snorkel, Queensland
Northern Lights: aurora, sky, Iceland, green, night
Bermuda Triangle: ships, planes, disappear, ocean, mystery
Mount Rushmore: presidents, faces, rock, America, carved
Trojan Horse: wooden, Greek, soldiers, hide, gift
Achilles heel: weakness, foot, Greek, arrow, tendon
Pandora's box: open, evil, Greek, hope, myth
Holy Grail: Jesus, cup, Monty Python, quest, search
Excalibur: sword, stone, King Arthur, pull, lake
Loch Ness Monster: Scotland, lake, Nessie, photo, water
Bigfoot: hairy, forest, footprints, Yeti, ape
Area 51: aliens, Nevada, secret, military, UFO
Conspiracy theory: secret, believe, moon landing, government, tinfoil
Ouija board: spirits, letters, ghosts, talk, séance
Horoscope: star sign, zodiac, predict, Leo, future
Fortune teller: crystal ball, future, palm, tarot, predict
Hypnosis: sleepy, watch, trance, swing, under
Placebo: pill, sugar, fake, drug, effect
Anaesthetic: surgery, sleep, numb, hospital, gas
Chiropractor: back, spine, crack, neck, bones
Acupuncture: needles, Chinese, skin, body, pain
Claustrophobia: small, spaces, fear, lift, trapped
Insomnia: sleep, awake, night, tired, can't
Amnesia: memory, forget, head, lost, remember
Cholesterol: heart, blood, fat, high, eggs
Metabolism: fast, food, body, weight, energy
Adrenaline: rush, scared, energy, hormone, jump
Vegan: meat, dairy, animals, plants, eat
Gluten: bread, wheat, free, coeliac, flour
Michelin star: restaurant, chef, food, tyre, award
Sourdough: bread, starter, bake, yeast, lockdown
Fondue: cheese, dip, melted, Swiss, pot
Tofu: soy, vegan, white, block, protein
Caviar: fish, eggs, expensive, posh, black
Truffle: mushroom, pig, chocolate, expensive, oil
Buffet: all you can eat, food, plate, serve, table
Karate: martial art, belt, chop, Japan, kick
Sumo wrestling: Japan, big, belly, ring, push
Fencing: sword, mask, sport, white, en garde
Curling: ice, broom, stone, Olympics, sweep
Synchronised swimming: water, nose clip, team, pool, dance
Triathlon: swim, run, cycle, three, race
Hat-trick: three, goals, football, score, row
Offside: football, referee, flag, rule, line
Photo finish: race, close, line, camera, end
Underdog: win, unlikely, expected, lose, sport
Home advantage: team, away, stadium, crowd, sport
Silver medal: second, gold, Olympics, place, bronze
Standing ovation: clap, audience, feet, applause, show
Understudy: actor, theatre, replace, sick, role
Cliffhanger: ending, suspense, episode, edge, next
Spoiler: ending, film, tell, plot, ruin
Sequel: second, film, next, part two, after
Documentary: real, film, Attenborough, nature, true
Ventriloquist: dummy, puppet, mouth, voice, lips
Stand-up comedian: jokes, funny, stage, laugh, microphone
One-hit wonder: song, single, famous, artist, band
Autotune: voice, singing, fix, pitch, Cher
Boy band: One Direction, singers, group, BTS, dance
Air guitar: pretend, play, instrument, rock, strings
Mixtape: songs, cassette, crush, music, list
Encore: more, concert, end, again, song
Paparazzi: photos, celebrities, famous, Lady Gaga, camera
Catfish: online, fake, dating, profile, whiskers
Ghosting: dating, ignore, reply, disappear, text
Third wheel: couple, date, extra, bike, friend
Midlife crisis: age, sports car, forty, young, old
Awkward silence: quiet, talk, conversation, date, nothing
Small talk: weather, chat, conversation, polite, strangers
White lie: truth, harmless, fib, tell, small
Poker face: cards, Lady Gaga, emotion, bluff, expression
Guilty pleasure: enjoy, secret, embarrassed, like, trashy
Plot twist: ending, surprise, story, unexpected, film
Red herring: clue, fish, mystery, false, distract
Scapegoat: blame, animal, fault, innocent, someone else
Sarcasm: mean, opposite, tone, joke, irony
Peer pressure: friends, teenager, everyone, smoking, force
Comfort zone: leave, safe, new, step, outside
Common sense: obvious, know, smart, stupid, practical
Second-hand: used, buy, old, charity, shop
Black market: illegal, buy, sell, organs, trade
Blackmail: threaten, secret, money, photos, pay
Alibi: crime, police, where, suspect, prove
Lie detector: truth, polygraph, police, test, machine
Witness protection: crime, new name, hide, police, mafia
Bodyguard: protect, Whitney Houston, Kevin Costner, celebrity, security
Bank robbery: money, steal, mask, gun, vault
Getaway car: escape, bank, crime, drive, thieves
Bounty hunter: money, criminal, Boba Fett, catch, reward
Undercover: secret, police, spy, disguise, pretend
Plagiarism: copy, essay, cheat, work, steal
Small print: contract, read, tiny, terms, conditions
Mortgage: house, bank, loan, pay, buy
Landlord: rent, house, tenant, flat, own
Insurance: car, pay, accident, policy, claim
Bankruptcy: money, broke, business, debt, Monopoly
Cryptocurrency: Bitcoin, money, digital, blockchain, coin
Stock market: shares, Wall Street, buy, crash, trade
Pyramid scheme: money, recruit, triangle, scam, sell
Minimum wage: pay, job, hour, low, money
Entrepreneur: business, start, company, own, money
Retirement: work, old, stop, pension, golf
Nine to five: Dolly Parton, job, work, hours, office
Rush hour: traffic, busy, commute, Jackie Chan, work
Pet peeve: annoy, hate, chewing, irritate, bother
Bucket list: die, things, do, before, travel
Glass ceiling: women, career, promotion, invisible, work
Domino effect: fall, chain, knock, line, next
Butterfly effect: wings, chaos, small, change, time travel
Catch-22: book, situation, win, lose, paradox
Loophole: law, contract, rule, avoid, legal
Silver lining: cloud, positive, good, bad, bright
Cold feet: wedding, nervous, socks, change, mind
Elephant in the room: obvious, talk, ignore, big, awkward
Wild goose chase: hunt, pointless, bird, search, run
Pot of gold: rainbow, leprechaun, end, Irish, coins
Goosebumps: cold, skin, scary, arms, hair
Brain freeze: ice cream, cold, head, eat, slushie
Food coma: eat, full, sleep, Christmas, tired
Pins and needles: foot, tingle, sleep, numb, sit
Sixth sense: Bruce Willis, dead people, ghosts, feel, psychic
Optical illusion: eyes, trick, see, picture, dress
Kaleidoscope: colours, tube, patterns, look, turn
Hologram: 3D, light, Tupac, image, Star Wars
Artificial intelligence: robot, computer, ChatGPT, smart, machine
Virtual reality: headset, goggles, game, 3D, fake
Self-driving car: Tesla, autopilot, wheel, hands, robot
Cloud storage: internet, files, save, Google Drive, sky
Firewall: computer, hacker, protect, internet, security
Algorithm: computer, TikTok, maths, feed, steps
Dark web: internet, illegal, hidden, buy, browser
Two-factor authentication: code, password, phone, log in, security
Incognito mode: browser, private, history, Google, secret
Software update: phone, computer, install, later, new
Spam: email, junk, meat, tin, unwanted
Autocorrect: phone, spelling, text, wrong, change
Influencer: Instagram, followers, famous, post, brand
Clickbait: headline, article, believe, internet, link
Trend: popular, fashion, TikTok, everyone, now
Minimalism: less, simple, art, few, design
Feng shui: Chinese, furniture, energy, room, arrange
Graffiti: spray, wall, Banksy, illegal, paint
Surrealism: Dalí, clocks, art, melting, dream
Haute couture: fashion, French, Paris, designer, expensive
Camouflage: hide, army, blend, green, pattern
Hibernation: bear, sleep, winter, cave, animals
Migration: birds, fly, winter, move, south
Metamorphosis: butterfly, change, caterpillar, Kafka, transform
Endangered species: animals, extinct, panda, few, protect
Food chain: eat, animals, lion, top, grass
Quicksand: sink, stuck, desert, slow, pull
Solar eclipse: moon, sun, block, dark, glasses
Leap year: February, 29, four, extra, day
Daylight saving: clock, hour, change, summer, forward
Equator: Earth, line, middle, hot, hemisphere
Tectonic plates: earthquake, move, continents, crust, crash
Pi: 3.14, circle, maths, number, apple
Roman numerals: numbers, X, V, letters, clock
Morse code: dots, dashes, SOS, message, telegraph
Sign language: deaf, hands, talk, hear, speak
Tongue twister: Peter Piper, she sells, say, fast, mouth
Palindrome: backwards, same, word, racecar, forwards
Onomatopoeia: sound, word, bang, buzz, spell
Haiku: poem, syllables, Japanese, five, seven
Autobiography: book, life, write, yourself, story
Urban legend: story, myth, true, scary, alligator
Initiation: join, club, fraternity, hazing, new
Boarding school: live, Hogwarts, sleep, away, students
Group project: work, school, lazy, together, team
Night shift: work, dark, hours, sleep, late
Jury duty: court, twelve, guilty, letter, trial
Parallel parking: car, space, street, kerb, test
Road rage: angry, driver, car, horn, shout
Speed dating: minutes, bell, meet, romantic, tables
Long-distance relationship: far, couple, love, video call, apart
Pick-up line: flirt, bar, fell from heaven, chat, cheesy
Mother-in-law: wife, husband, married, mum, jokes
Best man: wedding, speech, groom, ring, friend
Shotgun wedding: pregnant, marry, gun, quick, father
Surprise party: birthday, hide, shout, secret, jump
Housewarming: move, new, home, party, gift
Lost property: find, umbrella, school, missing, box
Security blanket: child, Linus, comfort, hold, soft
Imaginary friend: child, pretend, real, play, invisible
Practical joke: prank, whoopee cushion, trick, laugh, funny
Rain check: later, baseball, postpone, plans, weather
Plan B: first, backup, alternative, A, pill
Code word: secret, spy, password, agree, signal
Tip of the tongue: remember, word, mouth, almost, forget
Once in a blue moon: rare, never, often, sky, colour
Beginner's luck: first, win, new, try, fluke
Jack of all trades: master, skills, many, everything, none
`;
const read = (text, l) => text.trim().split('\n').map((line) => {
  const at = line.indexOf(':');
  return { w: line.slice(0, at), ban: line.slice(at + 1).split(',').map((x) => x.trim()), l };
});
export const FORBIDDEN = [...read(E, 1), ...read(M, 2), ...read(H, 3)];
