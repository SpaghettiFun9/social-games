// "question: option | option | option". The person in the seat picks for themselves.
const parse = (t) => t.trim().split('\n').map((line) => {
  const at = line.indexOf(':');
  return { q: line.slice(0, at), a: line.slice(at + 1).split('|').map((x) => x.trim()) };
});
export const SEAT = parse(`
On a free Saturday I'd rather: Sleep in | Go on an adventure | See friends | Stay in and watch something
My ideal holiday is: A beach | A big city | The mountains | Somewhere nobody goes
If I won a million dollars, the first thing I'd do is: Quit my job or study | Go travelling | Buy a house | Tell nobody
In a horror film I would: Die first | Be the last one alive | Be the killer | Refuse to go in the house
At a party you'll find me: On the dance floor | In the kitchen | Talking to the pet | Already gone home
My phone battery is usually: Above 80 percent | Somewhere in the middle | Under 20 percent | Dead
When I'm late it's because: I lost track of time | I couldn't find something | I left on time, really | I'm never late
The superpower I'd choose: Flying | Invisibility | Reading minds | Teleporting
My biggest fear out of these: Heights | Spiders | Public speaking | Being forgotten
I'm most likely to cry at: A film | A wedding | An argument | I don't cry
If I were an animal, I'd be: A cat | A dog | A bird | A bear
My best quality is: Being funny | Being kind | Being smart | Being loyal
My worst habit is: Being late | Being messy | Being on my phone | Being stubborn
In the morning I am: Cheerful | Silent | A monster | Still asleep
In an argument I: Go quiet | Get loud | Make a joke | Bring evidence
I'd most like to be famous for: Music | Acting | Sport | Inventing something
The meal I'd never skip: Breakfast | Lunch | Dinner | Midnight snack
The takeaway I'd order tonight: Pizza | Burgers | Something spicy | Sushi
My coffee order says: Black and simple | Milky and sweet | Tea, thanks | Neither
The chore I hate the most: Dishes | Laundry | Cleaning the bathroom | Taking out the bins
My bedroom is: Spotless | Tidy enough | A bit of a mess | A crime scene
My search history is mostly: Work or study | Shopping | Random questions at 2 a.m. | Things I'd rather not say
When someone sings happy birthday to me I: Love it | Smile awkwardly | Sing along | Want to hide
If I found $50 on the street I would: Keep it | Look for the owner | Hand it in | Spend it on everyone here
The most annoying thing is: Loud chewing | Slow walkers | People who are late | Spoilers
I'd rather be known as: The smart one | The funny one | The good-looking one | The reliable one
My dream home is: A flat in the city | A house by the sea | A cabin in the woods | A castle
My style is best described as: Comfortable | Smart | Colourful | Whatever was clean
The thing I'd save first in a fire: My phone | A photo | A pet or plant | My favourite clothes
If I had a boat, I'd name it after: A pun | Someone I love | A film | Myself
I'd be worst at: Living alone | Living without Wi-Fi | Living without music | Living with my parents
The game I always win: Cards | Video games | Trivia | I never win
My karaoke song would be: A power ballad | A rap | A cheesy pop hit | No chance
My driving is best described as: Careful | Fast | Confident but wrong | I don't drive
When a friend is sad I: Give advice | Give food | Make them laugh | Just listen
If I could live in any time, it would be: Now | The 1920s | The 1980s | 200 years from now
The first thing I notice about someone: Eyes | Smile | Voice | Shoes
I'd be most useful in a zombie apocalypse as: The leader | The cook | The fighter | The bait
My ideal first date is: Dinner | A walk | An activity, like bowling | A film
What I want most right now is: Sleep | Food | A holiday | A hug
My messages are mostly: Short and simple | Emojis and memes | Essays | Voice messages
The app I'd delete last: Messages | Music | Social media | Maps
If I could be great at one thing overnight: An instrument | A language | A sport | Cooking
The weather I love: Hot and sunny | Cold and crisp | Rainy | Stormy
The pet I'd have with no rules: A tiger | A penguin | A monkey | A dragon
On a long flight I: Sleep the whole way | Watch four films | Talk to my neighbour | Worry
I spend too much money on: Food | Clothes | Hobbies | Travel
If I got a tattoo today, it would be: A word | An animal | Something silly | No way
I'd rather work with: My hands | Numbers | People | Nobody
In a group project I: Do everything | Do my part | Make the slides pretty | Vanish
In school I was: The quiet one | The class clown | The teacher's favourite | The one in trouble
The best part of a holiday is: The food | The photos | The people | Doing nothing
If I had a talk show, the first guest would be: A comedian | A musician | A scientist | My best friend
If I were a pizza, I'd be: Margherita | Meat lovers | Hawaiian | Something nobody understands
If I were a kitchen item, I'd be: A knife | A blender | A spoon | The junk drawer
I'd describe my dancing as: Impressive | Enthusiastic | Dangerous | Nonexistent
When I'm stressed I: Eat | Clean | Sleep | Complain
I'd most like to have dinner with: An artist from history | A world leader | A sports star | A fictional character
The thing I'm pickiest about: Food | People | Clothes | Coffee or tea
If nobody would ever know, I'd: Read everyone's messages | Skip work for a month | Take the last slice | Nothing, I'm honest
The compliment I'd love most: You're so smart | You're so funny | You look amazing | You're a good friend
I'd last on a desert island for: A day | A week | A year | I'd run the place
The TV show I'd join: A cooking show | A survival show | A quiz show | A dating show
When I can't sleep I: Scroll | Think about 2012 | Read | Get up and eat
The bill arrives. I: Pay for everyone | Split it evenly | Work out exactly who had what | Go to the toilet
Somebody tells me a secret. I: Take it to the grave | Tell one person | Forget it by tomorrow | Tell everyone by accident
I'd rather lose: My wallet | My keys | My phone | My dignity
My parents would describe me as: A delight | Stubborn | A dreamer | A handful
My friends come to me for: Advice | A laugh | Food | A favour
The thing I'm most likely to forget: Names | Birthdays | Where I put things | What I was saying
I'd join: A band | A spy agency | A circus | A book club
The snack I'd guard with my life: Chocolate | Chips or crisps | Cheese | Fruit, honestly
If I were a villain my crime would be: A heist | Hacking | World domination | Parking badly
I'd be most upset if I lost: My photos | My music | My contacts | My game saves
My sense of humour is: Dry | Silly | Dark | Dad jokes
If I had to eat one cuisine forever: Italian | Japanese | Mexican | Indian
The best season is: Spring | Summer | Autumn | Winter
I make decisions with: My head | My heart | My stomach | A coin
I'd rather have a house with: A pool | A cinema room | A huge kitchen | A secret passage
A stranger sits next to me on the bus. I: Smile | Put headphones in | Start talking | Move
My biggest pet peeve in a flatmate would be: Dirty dishes | Loud music | Eating my food | Being too chatty
When I hear a noise at night I: Go and look | Hide under the covers | Wake somebody up | Sleep through it
I'd want my statue to be made of: Gold | Marble | Chocolate | Lego
If I opened a shop, it would sell: Books | Cakes | Plants | Random things I like
When someone takes my photo I: Strike a pose | Smile normally | Pull a face | Hide
I'm secretly good at: Fixing things | Reading people | Dancing | Lying
What makes me proudest: My friends | My work | Something I made | Surviving Mondays
On New Year's Eve I: Party all night | Watch the fireworks | Am asleep by ten | Make resolutions I'll break
I'd trade a year of my life for: A million dollars | Perfect health | True love | Nothing
The best invention is: The internet | The wheel | The bed | Coffee
The thing in my wardrobe I have too many of: Shoes | T-shirts | Jackets | Odd socks
If I could ask the future one question: Will I be rich? | Will I be happy? | Who won the sports? | Are there aliens?
My ringtone is: Silent, always | The default | A song | Something embarrassing
I'd rather be stuck in a lift with: A comedian | A doctor | A chef with food | Nobody
Losing at a board game makes me: Laugh | Demand a rematch | Go quiet | Check the rules
The fastest way to my heart is: Food | Laughter | Kindness | Leaving me alone
In my group of friends I'm: The parent | The wild card | The planner | The one who's asleep
If I could delete one thing from the world: Mosquitoes | Mondays | Queues | Adverts
The bravest thing I'd do: Skydive | Sing in public | Eat something strange | Tell someone how I feel
When I get home, first I: Take off my shoes | Eat | Change into comfy clothes | Collapse
I'd spend a day as: A celebrity | A cat | Someone in this room | The president
If my life had a genre it would be: Comedy | Drama | Adventure | Documentary
I'd choose to be reborn as: A bird | A rich person's dog | A tree | Me again
The thing I'd never lend: My car | My toothbrush | My favourite book or game | My money
Tonight I'll be: First to leave | Last to leave | Asleep on the sofa | Somehow in charge
`);
export const SEAT_SPICY = parse(`
My type is: Funny | Good-looking | Smart | Trouble
On a first date I'd: Kiss them | Wait for the third | See how it goes | Already have left
My flirting style is: Smooth | Awkward | Teasing | I don't notice I'm doing it
After a few drinks I get: Louder | Flirty | Emotional | Sleepy
My worst drunk habit is: Texting people | Dancing on things | Buying everyone shots | Crying
My go-to drink is: Beer | Wine | Cocktails | Water, I'm driving
I'd rather date someone: Older | Younger | My exact age | I don't care
The bedroom mood is: Lights on | Lights off | Candles | Whatever, I'm tired
The best time for it is: Morning | Afternoon | Night | 3 a.m.
I'm: Big spoon | Little spoon | No spooning | Starfish
My exes would describe me as: The one that got away | A bit much | Lovely, honestly | I'd rather not know
The biggest turn-off is: Bad breath | Arrogance | Being rude to waiters | Talking about an ex
The biggest turn-on is: Confidence | A sense of humour | A nice voice | Good cooking
If my ex walked in right now I'd: Say hello | Hide | Flirt with someone here | Leave
The number of people I've kissed is: 0 to 3 | 4 to 10 | 11 to 25 | I lost count
I'd go skinny dipping: Right now | If others did | After a few drinks | Never
The wildest place I'd hook up: A car | A beach | A plane | A bed, like a normal person
My most used dating move is: Eye contact | A terrible joke | Sending memes | Waiting to be noticed
I've gone through a partner's phone: Never | Once | More than once | They went through mine
My hangover cure is: Greasy food | Sleep | Water and regret | Another drink
I've sent a naughty photo: Never | Once | A few times | No comment
A friend's ex asks me out. I say: Yes | No | I ask my friend first | Depends on the friend
If I were a stripper, my song would be: Something classy | Something filthy | Something silly | I'd faint
The morning after, I: Make breakfast | Sneak out | Pretend to be asleep | Ask their name
In bed I am: In charge | Happy to be told | Giggling | Asleep
I'd forgive a cheating partner: Yes | Once | Never | Depends who with
My search history would: Get me fired | Make people laugh | Bore everyone | Be empty, which is worse
I'd rather receive: A love letter | A naughty text | Flowers | A pizza
My underwear today is: Matching | Comfortable | Full of holes | Not there
The best wedding behaviour is: Crying | Dancing | Flirting with a guest | Finishing the free bar
Someone here I'd kiss for a dare: Yes, one | Yes, a few | Nobody | Everybody
The longest I've been single: Under a year | One to three years | More than three years | I can't remember
Public affection is: Lovely | Fine in small doses | Awful | Only when jealous
I've had a crush on someone in this room: Yes | No | Still do | Next question
I'd rather be caught: Singing in the shower | Dancing naked | Talking to myself | Texting my ex
`);
