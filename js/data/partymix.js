// {A} and {B} become players. "rule" cards last a few turns. "points" cards can hand out a point.
const lines = (t) => t.trim().split('\n').map((x) => x.trim()).filter(Boolean);
const clean = {
  game: lines(`
{A} and {B}: thumb war. Best of three.
{A} and {B}: staring contest. First to laugh or look away loses.
{A} and {B}: rock, paper, scissors. Best of five.
{A} and {B}: arm wrestle. Everyone else picks a side first.
{A} and {B}: who can stand on one leg the longest?
{A} and {B}: say the alphabet, taking turns with one letter each. First to stumble loses.
{A} and {B}: name animals one after the other. First to repeat or freeze loses.
{A} and {B}: name countries one after the other. First to repeat or freeze loses.
{A} and {B}: name films one after the other. First to repeat or freeze loses.
{A} and {B}: name things in a kitchen one after the other. First to freeze loses.
{A} and {B}: name singers or bands one after the other. First to freeze loses.
{A} and {B}: talk only in questions. First to make a statement loses.
{A} and {B}: no laughing. The first to smile loses. Everyone else can help.
{A} and {B}: who can hum one note the longest?
{A} and {B}: who can hold their arms straight out the longest?
{A} and {B}: who can name the most vegetables in 15 seconds? Take turns.
{A} and {B}: dance battle. Everyone votes.
{A} and {B}: who can do the best impression of a dolphin? Everyone votes.
{A} and {B}: who can do the best evil laugh? Everyone votes.
{A} and {B}: who can pull the ugliest face? Everyone votes.
{A} and {B}: who can tell the better joke? Everyone votes.
{A} and {B}: sell the group your left shoe. Everyone votes for the better deal.
{A} and {B}: guess what number the group agreed on, from 1 to 20. Closest wins. Cover your ears while they choose.
{A} and {B}: flip a coin each. Different sides, {A} wins. Same side, {B} wins.
{A} and {B}: balance something on your head. Last one balancing wins.
{A} and {B}: back to back, draw a cat in the air for the group. Everyone votes.
{A} and {B}: on three, hold up fingers. Odd total, {A} wins. Even total, {B} wins.
{A} and {B}: first to find something red in the room wins.
{A} and {B}: first to touch something made of wood wins.
{A} and {B}: first to sit on the floor wins.
{A} and {B}: say a tongue twister three times each. Cleanest wins.
{A} and {B}: who can whisper the quietest sentence that the group still understands?
{A} and {B}: one minute of poker faces. The group does its worst.
Everyone: last to put a finger on their nose loses a point.
Everyone: last to stand up loses a point.
Everyone: last to touch the floor loses a point.
Everyone: last to put a hand on someone else's shoulder loses a point.
Everyone: point at who you think will win tonight. Whoever gets the most fingers gets a point.
Everyone: close your eyes. Open them when you think 20 seconds have passed. Closest wins.
Everyone: try to count to 20 as a group, one voice at a time, with no order. If two people talk, start again.
Everyone: hum the same song at the same time without agreeing on one first.
Everyone: start with {A}. Say a word each to build a story. Whoever breaks it loses a point.
Everyone: start with {A}. Name a fruit each. First to repeat or freeze loses.
Everyone: start with {A}. Name a car brand each. First to repeat or freeze loses.
Everyone: start with {A}. Name a Disney character each. First to freeze loses.
Everyone: start with {A}. Name something you'd find at a beach. First to freeze loses.
Everyone: start with {A}. Say a word that rhymes with “light”. First to freeze loses.
Everyone: start with {A}. Say a word that rhymes with “play”. First to freeze loses.
Everyone: start with {A}. I went to the shop and I bought… Repeat the list and add one thing.
Everyone: start with {A}. Count up, but say “buzz” instead of any number with a 7 in it or that divides by 7.
Everyone: start with {A}. Clap once, the next person twice, the next three times. First to lose count is out.
Everyone: play rock, paper, scissors against {A} at the same time. If you lose, sit down. Last one up wins.
`),
  one: lines(`
{A}: do your best impression of {B}. If the group guesses it's {B} without being told… well, they know now. Point for trying.
{A}: give everyone a nickname. They can each veto once.
{A}: tell the group something surprising about yourself. Point if nobody knew.
{A}: tell two truths and a lie. Point if you fool most of the group.
{A}: act out a film in 20 seconds. Point to whoever guesses it, and one for you.
{A}: hum a song. Point to whoever guesses it, and one for you.
{A}: make {B} laugh in 30 seconds for a point.
{A}: name five things in this room that weren't here ten years ago, in 15 seconds.
{A}: name six people in the room backwards, or everyone if there are fewer. Point if you manage it.
{A}: say the months of the year in alphabetical order. You get three tries.
{A}: spell “rhythm” out loud. No thinking time.
{A}: spell “necessary” out loud. No thinking time.
{A}: spell “onomatopoeia” out loud. No thinking time. Two points if you get it.
{A}: name a country for each letter of your first name.
{A}: name an animal for each letter of {B}'s first name.
{A}: name a food for each letter of your first name.
{A}: count backwards from 100 in sevens, five steps. Point if you get them all.
{A}: say the alphabet backwards from M to A. Point if you manage it.
{A}: do 10 star jumps while telling us what you ate yesterday.
{A}: speak for 30 seconds about doors without saying “um” or pausing.
{A}: speak for 30 seconds about potatoes without saying “um” or pausing.
{A}: speak for 30 seconds about clouds without saying “um” or pausing.
{A}: explain the plot of your favourite film in one sentence. Point to whoever guesses it.
{A}: describe {B} in three words. {B} decides if you get a point.
{A}: guess what {B}'s favourite colour, food and film are. A point for each.
{A}: guess what {B} had for breakfast. Three guesses for a point.
{A}: guess how many coins or cards are in {B}'s wallet or bag. Point if you're within two.
{A}: guess the time without looking. Point if you're within five minutes.
{A}: with your eyes closed, point at {B}. Spin round twice first.
{A}: with your eyes closed, say what {B} is wearing. Point if the group agrees.
{A}: leave the room. Everyone changes one thing. Come back and find it for a point.
{A}: invent a handshake with {B}. Point each if it's good.
{A}: invent a national holiday. Everyone votes if it should exist.
{A}: give {B} a job title. {B} has to introduce themselves with it for the rest of the game.
{A}: choose a word nobody can say until your next card. Anybody who says it loses a point.
{A}: choose someone to be your shadow for two minutes.
{A}: choose somebody to swap scores with, if you dare.
{A}: give one of your points to someone who has been kind tonight.
{A}: take a point from whoever has the most.
{A}: toss a coin. Heads, two points. Tails, lose one.
{A}: roll a dice, real or imaginary. {B} guesses the number. Point to {B} if they're right, or to you if not.
{A}: pick a number from 1 to 10 and whisper it to someone. The first to guess it gets a point.
{A}: sing the first line of any song that has the word “love” in it.
{A}: sing the first line of any song that has a colour in it.
{A}: show the group the last photo you took, or lose a point.
{A}: show the group your most used emoji and act it out.
{A}: tell the group the last thing you searched for, or lose a point.
{A}: call out a letter. Everyone has to name a food starting with it. Slowest loses a point.
{A}: call out a colour. Last to touch something that colour loses a point.
{A}: say a word. {B} says the first thing that comes to mind, and so on round the circle. Whoever stalls loses a point.
{A}: you're the judge. Everyone has 10 seconds to find the strangest object in the room. Point to your favourite.
{A}: you're the judge. Everyone makes an animal noise. Point to the best.
{A}: you're the judge. Everyone strikes a pose called “Monday morning”. Point to the best.
{A}: you're the judge. Everyone says the worst name for a baby. Point to the best.
{A}: you're the judge. Everyone says the worst thing to hear from a pilot. Point to the best.
{A}: you're the judge. Everyone says the worst pizza topping. Point to the best.
{A}: you're the judge. Everyone gives an excuse for being late. Point to the best.
{A}: you're the judge. Everyone invents a superhero with a useless power. Point to the best.
{A}: you're the judge. Everyone finishes the sentence “You know it's a bad hotel when…” Point to the best.
{A}: you're the judge. Everyone finishes the sentence “You know you're old when…” Point to the best.
{A}: you're the judge. Everyone finishes the sentence “My villain name would be…” Point to the best.
{A}: you're the judge. Everyone finishes the sentence “The real reason dinosaurs died out is…” Point to the best.
{A}: you're the judge. Everyone finishes the sentence “Never trust a person who…” Point to the best.
`),
  vote: lines(`
Vote: who would survive the longest alone in a forest? Point to the winner.
Vote: who is the best dressed right now? Point to the winner.
Vote: who tells the best stories? They have one minute to prove it.
Vote: who would be the worst at keeping a secret? They lose a point.
Vote: who has the best laugh? They have to show us.
Vote: who would be the best boss? They're in charge of snacks until the next card.
Vote: who is the most competitive? They start the next card with their hands behind their back.
Vote: who would win a hot dog eating contest? Point to the winner.
Vote: who is the biggest night owl? Point to the winner.
Vote: who would forget to come to their own birthday? They lose a point.
Vote: who should be given a day off tomorrow? Point to the winner.
Vote: who is the best driver? Point to the winner.
Vote: who gives the best hugs? They owe everyone one.
Vote: who would be the scariest teacher? They have to tell {A} off for something.
Vote: who has been on their phone the most tonight? They lose a point.
Vote: who has made everyone laugh the most tonight? Two points to the winner.
Vote: who is most likely to win this game? They lose a point to keep it fair.
Vote: should {A} or {B} be captain of a pirate ship? Point to the winner.
Vote: would {A} or {B} be the better spy? Point to the winner.
Vote: would {A} or {B} be the better chef? Point to the winner.
Vote: would {A} or {B} last longer without the internet? Point to the winner.
Vote: would {A} or {B} be the funnier teacher? Point to the winner.
Hands up if you have eaten something off the floor this month. Everyone with a hand up gets a point for honesty.
Hands up if you have been to more than five countries. Hands up people get a point.
Hands up if you can whistle. Anyone who can't loses a point, unless they try.
Hands up if you've cried at a cartoon. Hands up people get a point for honesty.
Hands up if you've ever got a friend's birthday wrong. Hands up people lose a point.
Hands up if you made your bed today. Hands up people get a point.
Hands up if you've laughed at your own joke tonight. Hands up people get a point.
Hands up if you've broken a bone. Best story gets a point.
Hands up if you've ever met someone famous. Best story gets a point.
`),
  rule: lines(`
New rule: nobody can say the word “no”. Slip and lose a point.
New rule: nobody can say the word “yes”. Slip and lose a point.
New rule: nobody can say anybody's name. Slip and lose a point.
New rule: nobody can point. Use your elbow instead. Slip and lose a point.
New rule: {A} is the boss. Everyone has to call them “captain”. Forget and lose a point.
New rule: {A} is the question master. If you answer a question they ask, you lose a point.
New rule: {A} has the magic thumb. When they put it on a surface, everyone copies. Last one loses a point.
New rule: {A} has the frozen pose. When they freeze, everyone freezes. Last one loses a point.
New rule: {A} and {B} are linked. Whenever one gets or loses points, so does the other.
New rule: {A} can only whisper.
New rule: {A} can only talk in the third person.
New rule: {A} has to sing everything they say.
New rule: {A} is {B}'s translator. {B} can't talk to anyone else.
New rule: {B} has to agree with everything {A} says.
New rule: everyone swaps names with the person on their left.
New rule: everyone has to drink, eat and hold their phone with their other hand. Slip and lose a point.
New rule: everybody speaks in an accent.
New rule: everyone has to clap before speaking. Forget and lose a point.
New rule: everyone has to keep one foot off the floor while someone reads a card.
New rule: no crossing your arms or legs. Slip and lose a point.
New rule: no showing your teeth. Laugh with your lips closed or lose a point.
New rule: no swearing. Slip and lose a point.
New rule: no laughing. Slip and lose a point.
New rule: no phones, except this one. Touch yours and lose a point.
New rule: compliment someone before you read a card. Forget and lose a point.
New rule: end every sentence with “my friend”. Forget and lose a point.
New rule: say “thank you, judge” after every card. Last one to say it loses a point.
New rule: the floor is lava whenever {A} says so. Last one with their feet down loses a point.
New rule: {A} can steal one point at any time, once, by shouting “pickpocket”.
New rule: points are doubled.
`),
};
const spicy = {
  game: lines(`
{A} and {B}: take turns naming cocktails. First to freeze loses.
{A} and {B}: take turns saying chat-up lines to each other. First to laugh loses.
{A} and {B}: hold eye contact for 30 seconds. First to smile loses.
{A} and {B}: seductive dance-off. Everyone votes.
{A} and {B}: take turns naming pet names for a partner. First to freeze loses.
{A} and {B}: who can read a food packet in the sexiest voice? Everyone votes.
{A} and {B}: on three, both say who here is the biggest flirt. If you match, a point each.
{A} and {B}: on three, both say your number of exes. Closest to three gets a point.
Everyone: start with {A}. Name something you'd find in a nightclub. First to freeze loses.
Everyone: start with {A}. Name a word for being drunk. First to freeze loses.
Everyone: start with {A}. Name a reason to leave a date early. First to freeze loses.
Everyone: start with {A}. Name a terrible thing to say in bed. First to freeze loses.
Everyone: start with {A}. Name a type of alcohol. First to freeze loses.
Everyone: point at who has had the wildest night out. They tell the story for two points.
Everyone: point at who you think is the best kisser. Most fingers gets a point.
Everyone: last to cheers somebody loses a point.
`),
  one: lines(`
{A}: tell us about your worst date for two points.
{A}: tell us about your first kiss for a point.
{A}: tell us the last time you flirted, and with whom, or lose a point.
{A}: tell us your stripper name. Point if it's good.
{A}: give {B} your best chat-up line. {B} gives it a score out of three. That's your points.
{A}: read out your last flirty message, or lose two points.
{A}: say which celebrity you'd leave everything for. No thinking time.
{A}: describe your type. The group says how true that has been.
{A}: describe your ex using only the title of a film.
{A}: describe your perfect night using three words.
{A}: marry, kiss, avoid: the group picks three names.
{A}: show us the face you make when you're flirting.
{A}: give a toast to your worst hangover.
{A}: swap drinks or snacks with {B}.
{A}: whisper your worst secret to {B}. {B} rates it out of ten, and can't say what it was.
{A}: let {B} write a message to anybody in your phone. You decide whether to send it. Three points if you do.
{A}: two truths and a lie about your love life. Point if you fool the group.
{A}: guess how many people {B} has kissed. Point if you're within two.
{A}: you're the judge. Everyone gives their best chat-up line. Point to the winner.
{A}: you're the judge. Everyone finishes the sentence “You know the date is over when…” Point to the best.
{A}: you're the judge. Everyone finishes the sentence “Nothing kills the mood like…” Point to the best.
{A}: you're the judge. Everyone finishes the sentence “My dating profile should warn people that…” Point to the best.
`),
  vote: lines(`
Vote: who has the best chat-up lines? They have to prove it on {A}.
Vote: who would be the best wingman? Point to the winner.
Vote: who is most likely to text their ex tonight? They hand their phone to {B} for two cards.
Vote: who would be the worst drunk flatmate? They lose a point.
Vote: who has the most dangerous search history? They get a point for surviving this long.
Vote: who is the biggest heartbreaker? Point to the winner.
Vote: would {A} or {B} last longer on a dating show? Point to the winner.
Vote: would {A} or {B} be the better stripper? Point to the winner.
Vote: would {A} or {B} be harder to date? Point to whoever gets fewer votes.
Hands up if you've ever texted an ex after midnight. Hands up people get a point for honesty.
Hands up if you've ever had a crush on someone here. Nobody has to explain.
Hands up if you've been thrown out of a bar or club. Best story gets a point.
Hands up if you've been on a date and never learnt their name. Point for honesty.
`),
  rule: lines(`
New rule: {A} and {B} are on a date. Everyone else is the waiter.
New rule: everybody has to flirt whenever they ask for something. Forget and lose a point.
New rule: nobody can say “drink”, “drunk” or “drinking”. Slip and lose a point.
New rule: call everyone “darling”. Forget and lose a point.
New rule: {A} gets a compliment from whoever reads a card. Forget and lose a point.
New rule: cheers before every sip. Forget and lose a point.
`),
};
const tag = (set, adult) => Object.entries(set).flatMap(([kind, list]) => list.map((t) => ({ kind, t, adult })));
export const PARTY = [...tag(clean, false), ...tag(spicy, true)];
