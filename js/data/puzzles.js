const parse = (t) => t.trim().split('\n').map((line) => { const [q, a, kind] = line.split(' = '); return { q: q.trim(), a: a.trim(), kind }; });
// Emoji puzzles: "emoji = answer = kind"
export const EMOJI = parse(`
🦁👑 = The Lion King = Film
🧊❄️👸 = Frozen = Film
🕷️🧑 = Spider-Man = Film
🦇🧑 = Batman = Film
🐟🔍 = Finding Nemo = Film
🧸📖 = Toy Story = Film
🚢🧊💔 = Titanic = Film
🦖🏝️🧬 = Jurassic Park = Film
👽📞🏠🚲 = E.T. = Film
👻🚫🔫 = Ghostbusters = Film
🏠🎈🎈👴 = Up = Film
👩‍🍳🐀🇫🇷 = Ratatouille = Film
🤖🌱🌍 = WALL-E = Film
🐼🥋 = Kung Fu Panda = Film
🌟⚔️ = Star Wars = Film
💍🌋🧙‍♂️ = The Lord of the Rings = Film
⚡👓🧙‍♂️ = Harry Potter = Film
🦈🏊‍♀️😱 = Jaws = Film
🍫🏭 = Charlie and the Chocolate Factory = Film
👠🌪️🦁🌈 = The Wizard of Oz = Film
🐘👂🎪 = Dumbo = Film
🧜‍♀️🌊 = The Little Mermaid = Film
🌹👹👸 = Beauty and the Beast = Film
🧞‍♂️🪔🐒 = Aladdin = Film
🍎👸7️⃣ = Snow White and the Seven Dwarfs = Film
👠🎃🕛 = Cinderella = Film
🐶🐶💯1️⃣ = 101 Dalmatians = Film
🐝🎬 = Bee Movie = Film
👶💼 = The Boss Baby = Film
🧅🟢👹 = Shrek = Film
🏎️⚡🔴 = Cars = Film
😀😢😡😱🤢🧠 = Inside Out = Film
💀🎸🌼 = Coco = Film
🌊🐔⛵👧 = Moana = Film
🐻🍯🎈 = Winnie-the-Pooh = Character
🧽🟨🍍 = SpongeBob SquarePants = TV show
👨‍👩‍👧‍👦🟡🍩 = The Simpsons = TV show
🦑🎮 = Squid Game = TV show
🐉👑⚔️❄️ = Game of Thrones = TV show
🧪🔥🚐💙 = Breaking Bad = TV show
👽🔦🚲🙃 = Stranger Things = TV show
🏝️✈️💥❓ = Lost = TV show
☕🛋️👫👫👫 = Friends = TV show
🕵️‍♂️🎻🔍 = Sherlock = TV show
🧟🚶 = The Walking Dead = TV show
👗👹 = The Devil Wears Prada = Film
🎩🐇👧🍄 = Alice in Wonderland = Film
🚗⏰⚡ = Back to the Future = Film
🔫🕴️🍸 = James Bond = Character
🐵🌍 = Planet of the Apes = Film
🦍🏙️✈️ = King Kong = Film
👨‍🚀🪐⏳ = Interstellar = Film
💤🌀🏙️ = Inception = Film
🔴💊🔵💊 = The Matrix = Film
🥊🇺🇸🏃‍♂️ = Rocky = Film
🏃‍♂️🍫🪶 = Forrest Gump = Film
🃏🤡 = Joker = Film
🎹🎭❤️🌃 = La La Land = Film
👨‍🦲💪🚗💨 = Fast and Furious = Film
🏴‍☠️🌊☠️ = Pirates of the Caribbean = Film
🎄😡💚 = How the Grinch Stole Christmas = Film
🏠👦😱🎄 = Home Alone = Film
👧💅🎀🌎 = Barbie = Film
🕺🌙🕶️⬛ = Men in Black = Film
🐧🐧👣🎵 = Happy Feet = Film
❄️🐿️🌰🦣 = Ice Age = Film
🐷🕷️🕸️ = Charlotte's Web = Film
👦🐯🚣 = Life of Pi = Film
👦🤥👃 = Pinocchio = Film
🧚‍♀️👦🪝🐊 = Peter Pan = Film
⚫🐆 = Black Panther = Film
🐜🧑 = Ant-Man = Film
🔨⚡🧔 = Thor = Film
🕷️👩‍🦰 = Black Widow = Film
🦸‍♂️🦸‍♀️👶👦👧 = The Incredibles = Film
🐈🎩📖 = The Cat in the Hat = Book
🐛🍎🍐🍑🦋 = The Very Hungry Caterpillar = Book
🐺🏠🐷🐷🐷 = The Three Little Pigs = Story
👧🐻🐻🐻🥣 = Goldilocks and the Three Bears = Story
👧🔴🐺👵 = Little Red Riding Hood = Story
👦🌱☁️🧌 = Jack and the Beanstalk = Story
🐢🏁🐇 = The Tortoise and the Hare = Story
👸🛏️🫛 = The Princess and the Pea = Story
🐸💋👸 = The Frog Prince = Story
👱‍♀️🏰💇‍♀️ = Rapunzel = Story
👦👧🍞🍬🏠 = Hansel and Gretel = Story
🦆😢🦢 = The Ugly Duckling = Story
🌧️🐱🐶 = Raining cats and dogs = Saying
🍰✅ = Piece of cake = Saying
🛋️🥔 = Couch potato = Saying
🐘🏠 = Elephant in the room = Saying
⏰🪽 = Time flies = Saying
💥🦵🍀 = Break a leg = Saying
🐓🥚❓ = Which came first, the chicken or the egg? = Saying
🧊🔨 = Break the ice = Saying
🐈💼 = Let the cat out of the bag = Saying
🔥🧯❌⛽ = Add fuel to the fire = Saying
🥶🦶 = Cold feet = Saying
🦋🦋🤰 = Butterflies in your stomach = Saying
🐦🪱⏰ = The early bird catches the worm = Saying
🌶️🥔 = Hot potato = Saying
🍎👁️ = The apple of my eye = Saying
🐒👀🐒🙌 = Monkey see, monkey do = Saying
🐷🪽 = When pigs fly = Saying
👀❤️1️⃣ = Love at first sight = Saying
🐦🐦🪨 = Kill two birds with one stone = Saying
🥛😭❌ = Don't cry over spilt milk = Saying
🥚🥚🧺☝️ = Don't put all your eggs in one basket = Saying
☁️9️⃣ = On cloud nine = Saying
🐍🌱 = Snake in the grass = Saying
🌙🔵 = Once in a blue moon = Saying
💰🚫🌳 = Money doesn't grow on trees = Saying
🐕🌭 = Hot dog = Food
🧈🪰 = Butterfly = Compound word
🌧️🏹 = Rainbow = Compound word
⭐🐟 = Starfish = Compound word
🦶🏀 = Football = Compound word
🧁☕ = Cupcake = Compound word
🍳🎂 = Pancake = Compound word
🌞🌸 = Sunflower = Compound word
❄️🧑 = Snowman = Compound word
🐝🏠 = Beehive = Compound word
🔥🪰 = Firefly = Compound word
🐉🪰 = Dragonfly = Compound word
👁️⚽ = Eyeball = Compound word
👂💍 = Earring = Compound word
🌊🐴 = Seahorse = Compound word
🌳🏠 = Treehouse = Compound word
🚪🔔 = Doorbell = Compound word
🔑🪵 = Keyboard = Compound word
🖐️👜 = Handbag = Compound word
🐴👟 = Horseshoe = Compound word
🌙💡 = Moonlight = Compound word
🦷🖌️ = Toothbrush = Compound word
💄🪵 = Lipstick = Compound word
🍍🍕 = Hawaiian pizza = Food
🐟🍟 = Fish and chips = Food
🥜🧈 = Peanut butter = Food
🍝🧆 = Spaghetti and meatballs = Food
🧀🍔 = Cheeseburger = Food
🍌🍦🍒 = Banana split = Food
🥓🥚 = Bacon and eggs = Food
🥑🍞 = Avocado toast = Food
🍎🥧 = Apple pie = Food
🌶️🐔🪽 = Spicy chicken wings = Food
🧋🫧 = Bubble tea = Food
☕🥛🎨 = Latte art = Food
🗼🥐🇫🇷 = Paris = Place
🗽🍎 = New York = Place
🎰💒🌵 = Las Vegas = Place
🦘🪃🏖️ = Australia = Place
🐫🔺🔺 = Egypt = Place
🍣🗻🌸 = Japan = Place
🍕🛵🏛️ = Italy = Place
🌋🏄🌺 = Hawaii = Place
🥨🍺🏰 = Germany = Place
🍫⛰️🧀 = Switzerland = Place
🌷🚲🧀 = The Netherlands = Place
🐻🪆❄️ = Russia = Place
🕌🐪🏙️ = Dubai = Place
🎡☕👑 = London = Place
🌉🌁🦭 = San Francisco = Place
🎭🛶🌊🇮🇹 = Venice = Place
⭐🎬🌴 = Hollywood = Place
☔🧑‍🤝‍🧑🎵 = Singin' in the Rain = Film
👑🎤🎹🎸 = Bohemian Rhapsody = Film
🎶🧑‍🏫⛰️ = The Sound of Music = Film
🐱🐱🎭 = Cats = Musical
👻🎭🌹 = The Phantom of the Opera = Musical
🧙‍♀️💚🧹 = Wicked = Musical
🟡🚇🌊 = Yellow Submarine = Song
💜🌧️ = Purple Rain = Song
👶🦈 = Baby Shark = Song
👁️🐅 = Eye of the Tiger = Song
🎤💎🌌 = Diamonds = Song
☂️🎤 = Umbrella = Song
🕯️💨 = Candle in the Wind = Song
🔥🧑‍🦱👧 = Girl on Fire = Song
👸💃1️⃣7️⃣ = Dancing Queen = Song
🎄❤️🫵 = All I Want for Christmas Is You = Song
🔔🔔🛷 = Jingle Bells = Song
🔴👃🦌 = Rudolph the Red-Nosed Reindeer = Song
⭐✨🎵 = Twinkle, Twinkle, Little Star = Song
🚣🚣🚣🌊 = Row, Row, Row Your Boat = Song
🕷️🌧️🚿 = Incy Wincy Spider = Song
🚌🛞🛞 = The Wheels on the Bus = Song
🎂🎶🫵 = Happy Birthday = Song
👨‍🌾🐄🐖🐔 = Old MacDonald Had a Farm = Song
`);

// Number riddles: "26 L in the A = 26 letters in the alphabet"
export const NUMBERS = parse(`
26 L in the A = 26 letters in the alphabet
7 D in a W = 7 days in a week
12 M in a Y = 12 months in a year
24 H in a D = 24 hours in a day
60 M in an H = 60 minutes in an hour
365 D in a Y = 365 days in a year
52 W in a Y = 52 weeks in a year
366 D in a L Y = 366 days in a leap year
52 C in a D = 52 cards in a deck
88 K on a P = 88 keys on a piano
8 L on a S = 8 legs on a spider
6 L on an I = 6 legs on an insect
4 W on a C = 4 wheels on a car
2 W on a B = 2 wheels on a bicycle
18 H on a G C = 18 holes on a golf course
11 P in a F T = 11 players in a football team
5 P in a B T = 5 players in a basketball team
64 S on a C = 64 squares on a chessboard
7 W of the W = 7 wonders of the world
7 D with S W = 7 dwarfs with Snow White
7 C of the R = 7 colours of the rainbow
50 S in the U S of A = 50 states in the United States of America
13 S on the A F = 13 stripes on the American flag
3 P for a F G in B = 3 points for a field goal in basketball
5 R in the O S = 5 rings in the Olympic symbol
8 P in the S S = 8 planets in the solar system
12 S of the Z = 12 signs of the zodiac
12 D of C = 12 days of Christmas
9 L of a C = 9 lives of a cat
101 D = 101 Dalmatians
40 T with A B = 40 thieves with Ali Baba
3 L P = 3 little pigs
3 B M, S H T R = 3 blind mice, see how they run
32 T in an A M = 32 teeth in an adult mouth
206 B in the H B = 206 bones in the human body
10 F on two H = 10 fingers on two hands
20 F and T = 20 fingers and toes
5 S of the B = 5 senses of the body
4 S in a Y = 4 seasons in a year
4 S in a D of C = 4 suits in a deck of cards
4 Q in a D = 4 quarters in a dollar
100 C in a M = 100 centimetres in a metre
1000 M in a K = 1000 metres in a kilometre
1000 G in a K = 1000 grams in a kilogram
12 I in a F = 12 inches in a foot
90 D in a R A = 90 degrees in a right angle
180 D in a T = 180 degrees in a triangle
360 D in a C = 360 degrees in a circle
3 S on a T = 3 sides on a triangle
8 S on a S S = 8 sides on a stop sign
6 S on a D = 6 sides on a dice
21 D on a D = 21 dots on a dice
5 V in the A = 5 vowels in the alphabet
13 in a B D = 13 in a baker's dozen
29 D in F in a L Y = 29 days in February in a leap year
100 Y in a C = 100 years in a century
10 Y in a D = 10 years in a decade
25 Y of M for a S W A = 25 years of marriage for a silver wedding anniversary
0 D C is the F P of W = 0 degrees Celsius is the freezing point of water
100 D C is the B P of W = 100 degrees Celsius is the boiling point of water
2 H on a C = 2 humps on a camel
1 H on a U = 1 horn on a unicorn
3 W from a G = 3 wishes from a genie
7 D S = 7 deadly sins
4 B in the B = 4 Beatles in the band
6 F in the T S F = 6 friends in the television show Friends
3 W on a T = 3 wheels on a tricycle
76 T in the B P = 76 trombones in the big parade
3 C in a F = 3 coins in a fountain
15 M of F = 15 minutes of fame
80 D A the W = 80 days around the world
20000 L U the S = 20,000 leagues under the sea
1001 A N = 1001 Arabian nights
99 B of B on the W = 99 bottles of beer on the wall
2 T D and a P in a P T = 2 turtle doves and a partridge in a pear tree
10 P in B = 10 pins in bowling
22 P on a F P = 22 players on a football pitch
6 S on a G = 6 strings on a guitar
4 S on a V = 4 strings on a violin
7 C on E = 7 continents on Earth
5 O on E = 5 oceans on Earth
`).map((x) => ({ ...x, kind: 'Number riddle' }));
