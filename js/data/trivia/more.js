import { parse, table } from './format.js';

export const SPORT = [...parse('sport', `
1 How many players does a football (soccer) team have on the pitch? = 11 | 10 | 9 | 12
1 Which sport is played at Wimbledon? = Tennis | Golf | Cricket | Badminton
1 How many rings are in the Olympic symbol? = 5 | 4 | 6 | 7
1 What colour card means a player is sent off in football? = Red | Yellow | Blue | Black
1 In which sport would you see a slam dunk? = Basketball | Volleyball | Tennis | Handball
1 In which sport do you hit a puck? = Ice hockey | Lacrosse | Curling | Polo
1 Which sport does Lionel Messi play? = Football | Tennis | Basketball | Golf
1 What kind of race is the Tour de France? = Cycling | Running | Motor racing | Sailing
1 In which sport can you bowl a strike or a spare? = Ten-pin bowling | Cricket | Baseball | Curling
1 What is Usain Bolt famous for? = Sprinting | Swimming | High jump | Boxing
1 What do you call three goals by one player in a match? = A hat-trick | A triple | A treble-top | A trio
1 How often are the Summer Olympics normally held? = Every 4 years | Every 2 years | Every 3 years | Every 5 years
1 Which sport uses a shuttlecock? = Badminton | Squash | Tennis | Table tennis
1 How many points is a touchdown worth in American football? = 6 | 7 | 3 | 5
2 How long is a marathon? = 42.2 km | 40 km | 45.5 km | 50 km
2 What is a score of zero called in tennis? = Love | Nil | Duck | Blank
2 What is one under par called in golf? = Birdie | Eagle | Bogey | Albatross
2 What is two under par on a hole called in golf? = Eagle | Birdie | Condor | Bogey
2 Who won the men's FIFA World Cup in 2022? = Argentina | France | Brazil | Croatia
2 Who won the men's FIFA World Cup in 2018? = France | Croatia | Germany | Belgium
2 Who won the men's FIFA World Cup in 2014? = Germany | Argentina | Brazil | Spain
2 Who won the men's FIFA World Cup in 2010? = Spain | Netherlands | Germany | Italy
2 Which swimmer has won the most Olympic gold medals? = Michael Phelps | Ian Thorpe | Mark Spitz | Katie Ledecky
2 Which boxer was born Cassius Clay? = Muhammad Ali | Mike Tyson | Joe Frazier | George Foreman
2 Which team did Michael Jordan win six NBA titles with? = Chicago Bulls | LA Lakers | Boston Celtics | Miami Heat
2 What surface is the French Open played on? = Clay | Grass | Hard court | Carpet
2 What is a perfect score in ten-pin bowling? = 300 | 200 | 250 | 360
2 How many holes are in a full round of golf? = 18 | 9 | 16 | 21
2 What colour jersey does the overall leader of the Tour de France wear? = Yellow | Green | Red | White
2 In which sport would you use a pommel horse? = Gymnastics | Show jumping | Polo | Fencing
2 In which sport would you see a scrum? = Rugby | Hockey | Water polo | Baseball
2 Which country are the All Blacks from? = New Zealand | South Africa | Wales | Fiji
2 Which sport is the national sport of Japan? = Sumo wrestling | Judo | Karate | Baseball
2 How high is a basketball hoop? = 10 feet | 9 feet | 11 feet | 12 feet
2 How many points is a field goal worth in American football? = 3 | 2 | 6 | 1
2 What do you call it when a batter in cricket is out for zero? = A duck | A goose | A blank | A dot
2 In which sport are there “silly” fielding positions? = Cricket | Baseball | Softball | Lacrosse
2 What is the highest possible score with a single dart? = 60 | 50 | 100 | 20
2 How many events are in a decathlon? = 10 | 7 | 5 | 12
2 How many events are in a heptathlon? = 7 | 6 | 8 | 10
2 Which three sports make up a triathlon? = Swimming, cycling, running | Running, rowing, cycling | Skiing, shooting, running | Swimming, rowing, running
2 Which two activities make up the winter biathlon? = Skiing and shooting | Skiing and skating | Shooting and running | Skating and sledding
2 How long is an Olympic swimming pool? = 50 metres | 25 metres | 100 metres | 75 metres
2 Which tennis player has the nickname Rafa? = Rafael Nadal | Roger Federer | Novak Djokovic | Andy Murray
2 Which sister of Serena Williams also won Wimbledon? = Venus | Oracene | Naomi | Coco
3 Where were the first modern Olympics held, in 1896? = Athens | Paris | London | Rome
3 Which country hosted and won the first men's FIFA World Cup in 1930? = Uruguay | Brazil | Argentina | Italy
3 Which country won the first men's Rugby World Cup in 1987? = New Zealand | Australia | South Africa | England
3 Which gymnast scored the first perfect 10 at the Olympics? = Nadia Comăneci | Olga Korbut | Simone Biles | Mary Lou Retton
3 At which city's Olympics did Jesse Owens win four gold medals? = Berlin | Los Angeles | London | Paris
3 What is the highest checkout possible with three darts? = 170 | 180 | 167 | 160
3 Foil, épée and sabre are weapons in which sport? = Fencing | Archery | Judo | Modern javelin
3 What is the highest rank in sumo wrestling? = Yokozuna | Ozeki | Sekiwake | Sensei
3 In which country did table tennis begin? = England | China | Japan | Sweden
3 What is the maximum break normally possible in snooker? = 147 | 155 | 100 | 180
3 Which country does the martial art capoeira come from? = Brazil | Portugal | Cuba | Argentina
3 Which country does the martial art taekwondo come from? = South Korea | Japan | China | Thailand
3 In what year did women first compete at the Olympics? = 1900 | 1896 | 1928 | 1948
3 Which Grand Slam tennis tournament is played first in the year? = Australian Open | French Open | Wimbledon | US Open
3 Which country did Formula 1 driver Ayrton Senna come from? = Brazil | Italy | Argentina | Portugal
3 How many gold medals did Usain Bolt keep from three Olympics? = 8 | 9 | 6 | 7
3 What is the name of the trophy in ice hockey's NHL? = Stanley Cup | Lombardi Trophy | Ryder Cup | Davis Cup
3 Which two regions compete for the Ryder Cup in golf? = Europe and the USA | Asia and Europe | Britain and Australia | USA and Canada
3 In which city would you find the football club Boca Juniors? = Buenos Aires | Rio de Janeiro | Madrid | Montevideo
`), ...table('sport', 'How many players does one side have on the field or court in {}?', `
2 basketball = 5|2 volleyball = 6|2 netball = 7|2 cricket = 11|2 baseball = 9|3 rugby union = 15|3 rugby league = 13|3 ice hockey, with the goalie = 6|3 water polo, with the goalkeeper = 7|3 beach volleyball = 2|3 Australian rules football = 18
`), ...table('sport', 'Which city hosted the Summer Olympics in {}?', `
2 2000 = Sydney|2 2004 = Athens|2 2008 = Beijing|2 2012 = London|2 2016 = Rio de Janeiro|2 2024 = Paris|3 1988 = Seoul|3 1992 = Barcelona|3 1996 = Atlanta|3 1984 = Los Angeles|3 1980 = Moscow|3 1976 = Montreal|3 1972 = Munich|3 1968 = Mexico City|3 1964 = Tokyo|3 1956 = Melbourne
`), ...table('sport', 'Which football club plays at {}?', `
2 Old Trafford = Manchester United|2 Anfield = Liverpool|2 Camp Nou = Barcelona|2 the Santiago Bernabéu = Real Madrid|3 Stamford Bridge = Chelsea|3 the Allianz Arena = Bayern Munich|3 the Parc des Princes = Paris Saint-Germain|3 the Emirates Stadium = Arsenal|3 Signal Iduna Park = Borussia Dortmund|3 Celtic Park = Celtic
`)];

export const FOOD = [...parse('food', `
1 What is the main ingredient in guacamole? = Avocado | Peas | Cucumber | Spinach
1 What is sushi often wrapped in? = Seaweed | Cabbage | Rice paper | Bamboo
1 Which fruit is wine usually made from? = Grapes | Apples | Cherries | Plums
1 What is the main ingredient in hummus? = Chickpeas | Lentils | Potatoes | White beans
1 What is tofu made from? = Soybeans | Rice | Chickpeas | Milk
1 What is a dried grape called? = Raisin | Prune | Date | Fig
1 What is a dried plum called? = Prune | Raisin | Date | Sultana
1 What is ketchup mainly made from? = Tomatoes | Red peppers | Beetroot | Strawberries
1 Which vegetable often makes people cry when they cut it? = Onion | Carrot | Potato | Celery
1 What do you call someone who eats no animal products at all? = Vegan | Vegetarian | Pescatarian | Carnivore
1 What is mozzarella? = A cheese | A pasta | A sausage | A bread
1 What do you call a scrambled, folded egg dish? = Omelette | Quiche | Pancake | Soufflé
1 Which fruit has varieties called Granny Smith and Pink Lady? = Apple | Pear | Peach | Grape
1 What gives carrots their usual colour? = Beta-carotene | Iron | Chlorophyll | Sugar
1 Which bean is used to make chocolate? = Cocoa bean | Coffee bean | Kidney bean | Vanilla bean
2 Which spice costs the most by weight? = Saffron | Vanilla | Cinnamon | Cardamom
2 What makes bread rise? = Yeast | Salt | Sugar | Oil
2 What makes chillies hot? = Capsaicin | Caffeine | Citric acid | Piperine
2 Which scale measures how hot a chilli is? = Scoville | Richter | Beaufort | Celsius
2 Which vitamin are oranges best known for? = Vitamin C | Vitamin D | Vitamin K | Vitamin B12
2 Which green paste is served with sushi? = Wasabi | Pesto | Matcha | Guacamole
2 Which nut is in Nutella? = Hazelnut | Almond | Walnut | Cashew
2 Which nut is marzipan made from? = Almond | Hazelnut | Pistachio | Pecan
2 Which fruit wears its seeds on the outside? = Strawberry | Raspberry | Kiwi | Fig
2 Which herb is the base of classic green pesto? = Basil | Parsley | Coriander | Mint
2 What is calamari? = Squid | Octopus | Prawn | Eel
2 Which Swiss cheese is famous for its holes? = Emmental | Gruyère | Raclette | Brie
2 Which meat is traditionally in a shepherd's pie? = Lamb | Beef | Pork | Chicken
2 What is tahini made from? = Sesame seeds | Sunflower seeds | Peanuts | Chickpeas
2 After water, which drink do people drink the most of worldwide? = Tea | Coffee | Milk | Cola
2 Which pasta's name means “butterflies”? = Farfalle | Penne | Fusilli | Rigatoni
2 Which pasta's name means “little worms”? = Vermicelli | Linguine | Orzo | Macaroni
2 Which pasta's name means “little tongues”? = Linguine | Vermicelli | Conchiglie | Farfalle
2 Which pasta's name comes from the word for pens or quills? = Penne | Orzo | Fettuccine | Ravioli
2 Halloumi is a type of what? = Cheese | Bread | Sausage | Olive
2 Earl Grey is a type of what? = Tea | Coffee | Biscuit | Cheese
2 Arborio is a type of what? = Rice | Cheese | Olive | Potato
2 Portobello is a type of what? = Mushroom | Cheese | Bread | Pepper
2 Hass is the best-known type of what? = Avocado | Potato | Apple | Lettuce
2 Jalapeño is a type of what? = Chilli | Cheese | Corn chip | Bean
2 What is the main ingredient in a traditional Japanese miso paste? = Soybeans | Seaweed | Rice vinegar | Fish
2 Which country grows the most coffee? = Brazil | Colombia | Vietnam | Ethiopia
2 Which milk is traditional Italian buffalo mozzarella made from? = Water buffalo milk | Goat's milk | Cow's milk | Sheep's milk
3 What gives Earl Grey tea its flavour? = Bergamot | Lavender | Jasmine | Lemon balm
3 Which dessert's name means “pick me up” in Italian? = Tiramisu | Panna cotta | Gelato | Cannoli
3 Which opera singer was the peach Melba named after? = Nellie Melba | Maria Callas | Joan Sutherland | Jenny Lind
3 What is couscous made from? = Wheat | Rice | Corn | Millet
3 What is polenta made from? = Corn | Wheat | Rice | Potato
3 What kind of plant does vanilla come from? = An orchid | A palm | A lily | A cactus
3 What is the word for the savoury “fifth taste”? = Umami | Kokumi | Dashi | Mirin
3 Medjool is a type of what? = Date | Olive | Fig | Nut
3 Maris Piper and Russet are types of what? = Potato | Apple | Tomato | Carrot
3 Which animal's milk is traditional Roquefort cheese made from? = Sheep | Goat | Cow | Buffalo
3 Which vegetable is also called an eggplant? = Aubergine | Courgette | Swede | Marrow
3 What is the American name for a courgette? = Zucchini | Eggplant | Rutabaga | Arugula
3 What is the American name for rocket leaves? = Arugula | Cilantro | Kale | Romaine
3 What is gelatine usually made from? = Animal collagen | Seaweed | Corn starch | Egg white
3 Which seaweed extract is a vegetarian replacement for gelatine? = Agar | Nori | Tahini | Tapioca
3 What kind of bread is a Vietnamese bánh mì served in? = A baguette | A flatbread | A steamed bun | A pita
3 Which fruit is known for its strong smell and is banned on some Asian trains? = Durian | Jackfruit | Papaya | Lychee
3 In which country was the Caesar salad invented? = Mexico | Italy | France | United States
`), ...table('food', 'Which country is {} from?', `
1 pizza = Italy|1 sushi = Japan|1 the taco = Mexico|1 the lamington = Australia
2 paella = Spain|2 moussaka = Greece|2 kimchi = South Korea|2 pho = Vietnam|2 goulash = Hungary|2 haggis = Scotland|2 poutine = Canada|2 pad thai = Thailand|2 fondue = Switzerland|2 butter chicken = India|2 the stroopwafel = Netherlands|2 jerk chicken = Jamaica|2 Peking duck = China|2 ratatouille = France|2 pierogi = Poland|2 Irish stew = Ireland
3 the brigadeiro = Brazil|3 ceviche = Peru|3 injera = Ethiopia|3 nasi goreng = Indonesia|3 chicken adobo = Philippines|3 wiener schnitzel = Austria|3 smørrebrød = Denmark|3 gravlax = Sweden|3 pastel de nata = Portugal|3 thieboudienne = Senegal|3 bunny chow = South Africa|3 khachapuri = Georgia|3 amok trey = Cambodia
`)];

export const WORDS = [...parse('words', `
1 How many letters are in the English alphabet? = 26 | 24 | 25 | 28
1 Which animal is always late in Alice in Wonderland? = The White Rabbit | The Cheshire Cat | The Dormouse | The Mad Hatter
1 What does the wolf blow down in The Three Little Pigs? = Houses | Trees | Bridges | Walls of a castle
1 Who leaves a glass slipper behind? = Cinderella | Snow White | Rapunzel | Belle
1 What is the opposite of “nocturnal”? = Diurnal | Eternal | Nautical | Annual
2 What do you call a word that reads the same backwards? = Palindrome | Anagram | Synonym | Acronym
2 What do you call a word made by rearranging the letters of another? = Anagram | Palindrome | Homonym | Acronym
2 What do you call two words that mean the same thing? = Synonyms | Antonyms | Homophones | Anagrams
2 What do you call words that sound the same but are spelt differently? = Homophones | Synonyms | Antonyms | Palindromes
2 How many lines does a sonnet have? = 14 | 12 | 10 | 16
2 How many syllables does a traditional haiku have? = 17 | 14 | 15 | 21
2 Which language has the most native speakers? = Mandarin Chinese | English | Spanish | Hindi
2 Which language do most people in Brazil speak? = Portuguese | Spanish | Brazilian | Italian
2 Which language do most people in Austria speak? = German | Austrian | French | Hungarian
2 What does “carpe diem” mean? = Seize the day | Know yourself | Time flies | Love conquers all
2 Which language does the word “karaoke” come from? = Japanese | Korean | Chinese | Hawaiian
2 Which language does the word “kindergarten” come from? = German | Dutch | Danish | French
2 Which language does the word “pyjamas” come from? = Hindi and Urdu | Arabic | Turkish | Chinese
2 Which language does the word “robot” come from? = Czech | Russian | German | Japanese
2 What does the “S” in RSVP stand for, in French? = S'il | Soirée | Samedi | Salut
2 What does GPS stand for? = Global Positioning System | General Path Signal | Global Place Search | Ground Position Satellite
2 What does CPU stand for? = Central processing unit | Computer power unit | Core program utility | Central print unit
2 What does USB stand for? = Universal Serial Bus | United System Board | Universal Storage Block | Ultra Speed Bus
2 What does “www” stand for? = World Wide Web | World Web Window | Wide World Web | Web Without Wires
2 Which letter is the most common in English? = E | A | T | S
2 What is a group of words like “Peter Piper picked a peck” called? = A tongue twister | A limerick | A riddle | A proverb
3 In which Shakespeare play does someone say “To be, or not to be”? = Hamlet | Macbeth | Othello | King Lear
3 Which Shakespeare play has three witches? = Macbeth | Hamlet | The Tempest | Julius Caesar
3 Which Shakespeare play has the moneylender Shylock? = The Merchant of Venice | Twelfth Night | Othello | Much Ado About Nothing
3 Which is Shakespeare's longest play? = Hamlet | King Lear | Richard III | Macbeth
3 What is the first book of the Bible? = Genesis | Exodus | Matthew | Psalms
3 Which of these is an English word that ends in “mt”? = Dreamt | Attempt | Unkempt | Exempt
3 Which word contains all five vowels in order? = Facetious | Education | Sequoia | Cauliflower
3 What is the dot over an i or j called? = A tittle | A cedilla | An umlaut | A serif
3 What is the & sign called? = Ampersand | Asterisk | Octothorpe | Caret
3 What does the prefix “tele-” mean? = Far | Sound | Fast | Light
3 What does “philanthropy” literally mean? = Love of people | Love of money | Love of wisdom | Fear of people
3 What was the name of the captain hunting Moby-Dick? = Ahab | Nemo | Hook | Flint
3 What is the surname of the brothers in Dostoevsky's last novel? = Karamazov | Romanov | Oblonsky | Rostov
3 Which fictional detective lives at Whitehaven Mansions and talks of “little grey cells”? = Hercule Poirot | Sherlock Holmes | Inspector Morse | Father Brown
`), ...table('words', 'Who wrote {}?', `
1 Romeo and Juliet = William Shakespeare|1 the Harry Potter books = J.K. Rowling|1 Charlie and the Chocolate Factory = Roald Dahl|1 The Cat in the Hat = Dr. Seuss|1 Diary of a Wimpy Kid = Jeff Kinney
2 Nineteen Eighty-Four = George Orwell|2 Pride and Prejudice = Jane Austen|2 The Hobbit = J.R.R. Tolkien|2 The Great Gatsby = F. Scott Fitzgerald|2 Frankenstein = Mary Shelley|2 Dracula = Bram Stoker|2 Murder on the Orient Express = Agatha Christie|2 The Hunger Games = Suzanne Collins|2 The Da Vinci Code = Dan Brown|2 The Shining = Stephen King|2 The Lion, the Witch and the Wardrobe = C.S. Lewis|2 Twilight = Stephenie Meyer|2 A Christmas Carol = Charles Dickens|2 Little Women = Louisa May Alcott|2 The Adventures of Tom Sawyer = Mark Twain|2 The Jungle Book = Rudyard Kipling|2 A Game of Thrones = George R.R. Martin|2 Percy Jackson = Rick Riordan
3 War and Peace = Leo Tolstoy|3 Don Quixote = Miguel de Cervantes|3 The Alchemist = Paulo Coelho|3 The Kite Runner = Khaled Hosseini|3 The Odyssey = Homer|3 One Hundred Years of Solitude = Gabriel García Márquez|3 Crime and Punishment = Fyodor Dostoevsky|3 To Kill a Mockingbird = Harper Lee|3 Brave New World = Aldous Huxley|3 Lord of the Flies = William Golding|3 The Handmaid's Tale = Margaret Atwood|3 Beloved = Toni Morrison|3 Norwegian Wood = Haruki Murakami|3 The Hitchhiker's Guide to the Galaxy = Douglas Adams|3 Jane Eyre = Charlotte Brontë|3 Wuthering Heights = Emily Brontë|3 Treasure Island = Robert Louis Stevenson|3 The Picture of Dorian Gray = Oscar Wilde|3 The Old Man and the Sea = Ernest Hemingway
`), ...table('words', 'What is the study of {} called?', `
2 stars and space = Astronomy|2 living things = Biology|2 ancient remains = Archaeology|2 animals = Zoology|2 weather = Meteorology|3 birds = Ornithology|3 insects = Entomology|3 where words come from = Etymology|3 fungi = Mycology|3 earthquakes = Seismology|3 fossils = Palaeontology|3 rocks = Geology|3 fish = Ichthyology|3 blood = Haematology|3 old age = Gerontology|3 wine = Oenology|3 flags = Vexillology
`), ...table('words', 'What is the fear of {} called?', `
2 spiders = Arachnophobia|2 small spaces = Claustrophobia|3 heights = Acrophobia|3 open or crowded spaces = Agoraphobia|3 snakes = Ophidiophobia|3 clowns = Coulrophobia|3 water = Aquaphobia|3 the dark = Nyctophobia|3 the number 13 = Triskaidekaphobia|3 foreigners = Xenophobia
`), ...table('words', 'In which language does “{}” mean thank you?', `
1 gracias = Spanish|1 merci = French|2 grazie = Italian|2 danke = German|2 obrigado = Portuguese|2 arigatō = Japanese|2 xièxie = Mandarin|2 kamsahamnida = Korean|2 cảm ơn = Vietnamese|3 spasibo = Russian|3 shukran = Arabic|3 efcharistó = Greek|3 tack = Swedish|3 teşekkürler = Turkish|3 dziękuję = Polish|3 terima kasih = Malay and Indonesian|3 asante = Swahili|3 mahalo = Hawaiian|3 kiitos = Finnish|3 salamat = Tagalog
`)];

export const GENERAL = [...parse('general', `
1 What colour do you get when you mix blue and yellow? = Green | Purple | Orange | Brown
1 What colour do you get when you mix red and white? = Pink | Orange | Purple | Peach
1 How many sides does a hexagon have? = 6 | 5 | 7 | 8
1 How many sides does an octagon have? = 8 | 6 | 7 | 10
1 How many degrees are in a right angle? = 90 | 45 | 60 | 180
1 How many suits are in a pack of cards? = 4 | 3 | 5 | 6
1 How many squares are on a chessboard? = 64 | 48 | 81 | 100
1 What is Mario's brother called? = Luigi | Wario | Toad | Bowser
1 Which Pokémon is yellow and says its own name with a spark? = Pikachu | Charmander | Squirtle | Psyduck
1 In which game do you mine blocks and run from Creepers? = Minecraft | Roblox | Terraria | Fortnite
1 How many months have at least 28 days? = 12 | 1 | 11 | 4
1 What is 7 times 8? = 56 | 54 | 63 | 48
1 How many seconds are in two minutes? = 120 | 100 | 90 | 180
1 Who had snakes for hair in Greek myth? = Medusa | Athena | Helen | Pandora
2 What is the square root of 144? = 12 | 14 | 11 | 16
2 What is the next prime number after 13? = 17 | 15 | 19 | 14
2 What does the Roman numeral L stand for? = 50 | 100 | 500 | 5
2 What does the Roman numeral D stand for? = 500 | 50 | 1,000 | 100
2 What is the only even prime number? = 2 | 4 | 6 | 0
2 How many pieces does each player start with in chess? = 16 | 12 | 8 | 20
2 Which chess piece can jump over others? = Knight | Bishop | Rook | Queen
2 How many dots are on a pair of dice? = 42 | 36 | 21 | 48
2 How many tiles does each player start with in Scrabble? = 7 | 8 | 6 | 10
2 Which two letters are worth 10 points in English Scrabble? = Q and Z | X and Z | J and Q | K and X
2 How much do you collect for passing Go in classic Monopoly? = 200 | 100 | 400 | 500
2 How many cards does each player start with in Uno? = 7 | 5 | 8 | 10
2 What is Mario's job? = Plumber | Builder | Chef | Electrician
2 What is the best-selling video game of all time? = Minecraft | Tetris | Grand Theft Auto V | Wii Sports
2 Inky, Blinky, Pinky and who chase Pac-Man? = Clyde | Stinky | Donny | Frank
2 In the Legend of Zelda games, what is the hero called? = Link | Zelda | Ganon | Epona
2 Which company makes the PlayStation? = Sony | Microsoft | Nintendo | Sega
2 Which company makes the Switch? = Nintendo | Sony | Sega | Atari
2 In what year did the first iPhone go on sale? = 2007 | 2005 | 2009 | 2010
2 Who founded Apple with Steve Wozniak? = Steve Jobs | Bill Gates | Tim Cook | Larry Page
2 Who founded Microsoft with Paul Allen? = Bill Gates | Steve Jobs | Jeff Bezos | Mark Zuckerberg
2 Which company owns Instagram and WhatsApp? = Meta | Google | Apple | Amazon
2 Which company owns YouTube? = Google | Meta | Amazon | Netflix
2 What gift is traditional for a 25th wedding anniversary? = Silver | Gold | Diamond | Paper
2 What gift is traditional for a 50th wedding anniversary? = Gold | Silver | Ruby | Diamond
2 What gift is traditional for a first wedding anniversary? = Paper | Cotton | Wood | Silver
2 What star sign is someone born on 1 January? = Capricorn | Aquarius | Sagittarius | Pisces
2 What star sign is someone born on 14 February? = Aquarius | Pisces | Capricorn | Aries
2 What star sign is someone born on 31 October? = Scorpio | Libra | Sagittarius | Virgo
2 Which of these is not in the Chinese zodiac? = Cat | Rat | Rooster | Pig
2 Who flew too close to the Sun in Greek myth? = Icarus | Hermes | Perseus | Orpheus
2 Which monster was half man and half bull? = Minotaur | Centaur | Cyclops | Satyr
2 How many heads does Cerberus usually have? = 3 | 2 | 7 | 9
2 Which museum is the Mona Lisa in? = The Louvre | The Uffizi | The Prado | The British Museum
2 Which artist cut off part of his own ear? = Vincent van Gogh | Pablo Picasso | Claude Monet | Salvador Dalí
2 Which company is famous for flat-pack furniture and meatballs? = IKEA | Muji | H&M | Volvo
2 What colour is an aeroplane's flight recorder, or “black box”? = Orange | Black | Grey | Yellow
2 What is the Japanese art of folding paper? = Origami | Ikebana | Bonsai | Kintsugi
2 What is the Japanese art of growing miniature trees? = Bonsai | Origami | Ikebana | Kabuki
2 Which country does the car maker Ferrari come from? = Italy | Germany | France | Spain
2 Which country does the car maker Volvo come from? = Sweden | Norway | Germany | Finland
2 Which country does the car maker Hyundai come from? = South Korea | Japan | China | Malaysia
3 What is the sum of the angles in a triangle? = 180 degrees | 90 degrees | 360 degrees | 270 degrees
3 How many sides does a dodecagon have? = 12 | 10 | 20 | 11
3 What is the value of pi to two decimal places? = 3.14 | 3.41 | 3.12 | 3.16
3 What number does the Roman numeral XC stand for? = 90 | 110 | 40 | 60
3 What comes next: 1, 1, 2, 3, 5, 8? = 13 | 11 | 12 | 16
3 How many zeros does a billion have? = 9 | 6 | 8 | 12
3 Which company began by making playing cards in 1889? = Nintendo | Sony | Hasbro | Sega
3 What was the first toy advertised on US television? = Mr. Potato Head | Barbie | Lego | Slinky
3 Which country does Lego come from? = Denmark | Sweden | Germany | Netherlands
3 Which birthstone belongs to July? = Ruby | Emerald | Sapphire | Opal
3 What is Japanese pottery repaired with gold called? = Kintsugi | Raku | Ikebana | Wabi-sabi
3 How many black keys are on a full-size piano? = 36 | 32 | 40 | 52
3 What is Canada's national winter sport? = Ice hockey | Skiing | Curling | Figure skating
3 In which country did Volkswagen begin? = Germany | Austria | Italy | Sweden
3 Which search engine was first called BackRub? = Google | Yahoo | Bing | Ask
`), ...table('general', 'Who painted {}?', `
1 the Mona Lisa = Leonardo da Vinci|2 The Starry Night = Vincent van Gogh|2 The Scream = Edvard Munch|2 Guernica = Pablo Picasso|2 The Persistence of Memory = Salvador Dalí|2 the Water Lilies series = Claude Monet|2 Campbell's Soup Cans = Andy Warhol|2 the ceiling of the Sistine Chapel = Michelangelo|3 Girl with a Pearl Earring = Johannes Vermeer|3 The Kiss, covered in gold leaf = Gustav Klimt|3 The Birth of Venus = Sandro Botticelli|3 The Night Watch = Rembrandt|3 American Gothic = Grant Wood|3 Nighthawks = Edward Hopper|3 The Two Fridas = Frida Kahlo|3 The Son of Man, with an apple for a face = René Magritte|3 The School of Athens = Raphael
`), ...table('general', 'In mythology, who is {}?', `
2 the Greek god of the sea = Poseidon|2 the king of the Greek gods = Zeus|2 the Greek god of the underworld = Hades|2 the Greek goddess of love = Aphrodite|2 the Roman god of war = Mars|2 the Norse god of thunder = Thor|3 the Greek goddess of wisdom = Athena|3 the Greek messenger of the gods = Hermes|3 the Norse trickster god = Loki|3 the Roman goddess of love = Venus|3 the Egyptian god with a jackal's head = Anubis|3 the Egyptian god of the Sun = Ra|3 the Norse god with one eye = Odin|3 the Greek titan who holds up the sky = Atlas|3 the Hindu god with an elephant's head = Ganesha
`)];
