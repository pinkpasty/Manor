// Manor: people who owe you, and what happens on the collection round. Every one plays out differently.
// An option is [label, result] or [label, { roll, by, ok, bad }]. Results: p share of the money, r respect, h heat,
// late [share, nights, message], fav, crew [type, number], hurt, load (goods kind), rel [family, change], spy, t title, x text, g good
(function (window) {
const DEBT = {
  dog: { x: 'There is a greyhound asleep on the sofa, wearing a better coat than yours.', say: '“That’s Invoice. He runs Thursday, trap two. He’s worth ten times what I owe.”', o: [
    ['Take the dog instead', { roll: 11, by: 'luck', ok: { late: [2.4, 2, 'Invoice came in first at the dog track'], r: 10, g: 1, t: 'You own a greyhound', x: 'He gets in the car like he has been waiting for you his whole life. He does look quick.' }, bad: { r: 6, g: 0, t: 'You own a greyhound', x: 'He gets in the car and is sick in it. On Thursday he stops halfway round to look at the crowd.' } }],
    ['Half now, and keep the dog', { p: .5, g: 1, t: 'A sensible man', x: '{w} counts out {h} and kisses the dog.' }],
    ['Stand there until it is all paid', { roll: 12, by: 'lean', ok: { p: 1, g: 1, t: 'Paid in full', x: 'There was money under the dog. There was always money under the dog.' }, bad: { p: .2, h: 4, g: 0, t: 'The dog bit you', x: 'Fast, as advertised.' } }]] },
  twin: { x: 'The door opens before you knock. It is {w}, in a different jumper.', say: '“You’ll be after my twin. He’s gone to Spain.”', o: [
    ['Ask to see his hands', { roll: 8, by: 'eye', ok: { p: 1, r: 12, g: 1, t: 'There is no twin', x: 'Same ring. Same scar. Same look on the face when you point at them both. {n}, and an apology.' }, bad: { g: 0, t: 'A very good twin', x: 'You leave. Two streets away you remember {w} told you once about being an only child.' } }],
    ['Leave a message with the twin', { late: [.8, 2, 'The twin came back from Spain and paid up'], g: 1, t: 'Message delivered', x: 'You explain slowly what happens to people whose brothers go to Spain. The twin goes a bit pale.' }],
    ['Go in and wait for Spain to end', { roll: 11, by: 'lean', ok: { p: 1, h: 3, g: 1, t: 'Spain was brief', x: 'You sit down and turn the television on. The twin remembers where the money is by the adverts.' }, bad: { h: 9, g: 0, t: 'A neighbour rang it in', x: 'You go out the back as the car pulls up at the front.' } }]] },
  party: { x: 'Balloons on the gate. Twenty children, one bouncy castle, and {w} holding a cake.', say: '“Not today. Please. She’s six.”', o: [
    ['Have some cake. Come back tomorrow', { late: [1.25, 1, 'Paid the day after the party, with extra'], r: 25, g: 1, t: 'You sang happy birthday', x: 'You were flat. Nobody minded. {w} will not forget it.' }],
    ['A quiet word in the kitchen', { roll: 9, by: 'talk', ok: { p: 1, g: 1, t: 'Paid between the jelly and the ice cream', x: '{n} out of a teapot. You are back in the garden before the candles.' }, bad: { p: .4, h: 6, r: -8, g: 0, t: 'Grandma was in the kitchen', x: 'She has a voice like a fire alarm. You take what is on the side and go.' } }],
    ['Do it in front of everybody', { p: 1, r: -35, h: 8, g: 0, t: 'You got your money', x: 'The music stops. Every parent on the street sees your face. {n} is not worth what that cost you.' }]] },
  stock: { x: 'The hallway is boxes, floor to ceiling. You have to turn sideways.', say: '“I’ve no cash. What I’ve got is stock. Take it, sell it, we’re square.”', o: [
    ['Take the stock', { load: 1, g: 1, t: 'Square', x: 'It takes four of you an hour. Somebody will want it, if there is anything in it.' }],
    ['Cash. Not boxes', { roll: 11, by: 'lean', ok: { p: 1, g: 1, t: 'There was cash', x: 'It was in one of the boxes. {w} has to open nineteen of them.' }, bad: { p: .35, g: 0, t: 'There was some cash', x: '{w} is not lying about the rest. You have a paper cut.' } }],
    ['Open one first', { roll: 9, by: 'eye', ok: { load: 2, g: 1, t: 'You picked the right pallet', x: 'Most of it is rubbish. The stack by the stairs is not, and that is the one you take.' }, bad: { load: 0, g: 0, t: 'You picked the wrong pallet', x: 'It looked good on top.' } }]] },
  croft: { ch: 2, x: 'Someone is already at the kitchen table. Big lad, Croft written all over him.', say: '“Queue’s behind me, pal.”', o: [
    ['Tell him he is leaving', { roll: 12, by: 'lean', ok: { p: 1.2, r: 30, rel: ['croft', -10], g: 1, t: 'He left', x: 'He looks at you, then past you, at how many there are. He leaves what he had already collected.' }, bad: { hurt: 3, h: 6, r: -10, g: 0, t: 'He did not leave', x: 'It was a small kitchen and he knew it better than you.' } }],
    ['Sit down and share a pot of tea', { roll: 10, by: 'talk', ok: { p: .6, rel: ['croft', 8], g: 1, t: 'Split down the middle', x: 'He is called Darren and he hates this job. You split it. He says to say hello if you are ever stuck.' }, bad: { p: 0, rel: ['croft', -4], g: 0, t: 'He drank your tea', x: 'And took the money, and the biscuits.' } }],
    ['Let him have this one', { rel: ['croft', 14], r: -8, g: 0, t: 'You let it go', x: 'Lee Croft will hear you were polite. He will not know what to make of it.' }]] },
  widow: { x: 'A woman in black answers. There is a hearse outside. {w} is not in it, {w} is the one left with the bills.', say: '“He told me about you. He said you were always fair.”', o: [
    ['Write it off', { r: 45, fav: 1, g: 1, t: 'The debt died with him', x: 'You tear the page out and put it in her hand. By Sunday the whole estate knows. That is worth a favour.' }],
    ['Take half, in her own time', { late: [.6, 3, 'She paid you, a bit at a time'], r: 8, g: 1, t: 'In her own time', x: 'She nods. She writes the date down.' }],
    ['A debt is a debt', { p: 1, r: -45, h: 4, g: 0, t: 'You took it', x: 'She gives you the envelope from the funeral. Nobody in the room looks at you.' }]] },
  copper: { x: 'There is a policeman at the table in his socks, eating toast.', say: '“This is my brother-in-law,” says {w}, very fast. “Off duty.”', o: [
    ['You are here about the windows', { roll: 8, by: 'talk', ok: { late: [1.3, 1, 'The window money arrived'], g: 1, t: 'You sold him windows', x: 'He asks good questions. You give good answers. {w} pays the next day, and the brother-in-law still wants a quote.' }, bad: { h: 11, g: 0, t: 'He used to fit windows', x: 'He asks what a trickle vent is.' } }],
    ['Wrong house. Sorry', { g: 0, t: 'Wrong house', x: 'You can feel him looking at your number plate.', h: 3 }],
    ['Sit down and ask for it anyway', { roll: 15, by: 'lean', ok: { p: 1.4, r: 35, g: 1, t: 'You have some nerve', x: 'He puts his toast down, thinks about his pension, and picks it up again. {w} pays with shaking hands.' }, bad: { h: 20, g: 0, t: 'He was not that off duty', x: 'He writes your name on the back of his hand.' } }]] },
  fire: { x: 'The shop is a black hole with a sign on it. {w} is standing outside in the rain, not looking very upset.', say: '“Insurance pays out Friday. Every penny. Just give me till Friday.”', o: [
    ['Give it till Friday', { roll: 7, by: 'luck', ok: { late: [1.6, 3, 'The insurance paid out, and so did the shop'], g: 1, t: 'Friday it is', x: 'You shake on it. {w} smells of petrol.' }, bad: { late: [.3, 3, 'The insurers asked questions. You got scraps'], g: 0, t: 'Friday it is', x: 'You shake on it. A man in a suit is taking photographs of the back door.' } }],
    ['Ask who lit it', { roll: 10, by: 'eye', ok: { p: 1.3, r: 10, g: 1, t: 'You did not even have to finish the sentence', x: 'The money comes out of the van, with a bit on top for your silence.' }, bad: { p: 0, r: -4, g: 0, t: 'Deeply offended', x: '{w} cries. It is quite good. You find out on Friday it was all of it lies.' } }],
    ['Take the van', { p: .7, g: 1, t: 'You have a van', x: 'It is the only thing that was not on fire. Funny, that.' }]] },
  dice: { x: '{w} has a card table set up in the front room, and has clearly been waiting.', say: '“Double or nothing. One roll. You throw it yourself.”', o: [
    ['Throw it', { roll: 11, by: 'luck', ok: { p: 2, r: 15, g: 1, t: 'Double', x: '{w} looks at the dice for a long time, then goes and gets the other half.' }, bad: { r: 8, g: 0, t: 'Nothing', x: 'A deal is a deal. You leave with less than you came with, and a story people like.' } }],
    ['Check the dice first', { roll: 9, by: 'eye', ok: { p: 1.5, r: 12, g: 1, t: 'Loaded', x: 'It lands on two every time. {w} pays up, and pays extra for you not mentioning it.' }, bad: { p: .5, g: 0, t: 'Nothing wrong with it', x: '{w} is hurt that you asked. You settle on half.' } }],
    ['You do not gamble', { p: .8, g: 1, t: 'Nearly all of it', x: '“Shame,” says {w}, and pays you {n}, less a bit for the disappointment.' }]] },
  window: { x: 'Nobody answers. Then you hear a window go up round the back.', say: 'One leg is already over the fence.', o: [
    ['After them', { roll: 10, by: 'run', ok: { p: 1, r: 10, g: 1, t: 'Caught on the third fence', x: 'Both of you are too old for this. {w} pays while you get your breath back.' }, bad: { hurt: 1, g: 0, t: 'Fast, for that age', x: 'One of yours has gone through a greenhouse.' } }],
    ['Wait by the car', { roll: 9, by: 'eye', ok: { p: 1, g: 1, t: 'They always come back for the car', x: 'Forty minutes. {w} comes round the corner whistling, sees you, and stops whistling.' }, bad: { p: 0, g: 0, t: 'It was not their car', x: 'You find this out when the owner comes out.' } }],
    ['Go in and take the television', { p: .45, h: 3, g: 1, t: 'It is a nice television', x: 'You leave the remote on the side, with a note.' }]] },
  secret: { ch: 2, x: '{w} shuts the door behind you, then the curtains.', say: '“I can’t pay you. But I clean offices. You would not believe what people leave on a desk.”', o: [
    ['Take the information', { spy: 1, r: 6, g: 1, t: 'Worth more than money', x: 'Names, numbers, who is sleeping where. You now know exactly who one of the families has, everywhere they have them.' }],
    ['Take half the money', { p: .5, g: 1, t: 'Half', x: 'You tell {w} to keep cleaning.' }],
    ['Both', { roll: 13, by: 'talk', ok: { p: .7, spy: 1, g: 1, t: 'Both', x: 'You are not even sure how you did that.' }, bad: { p: 0, r: -6, g: 0, t: 'Neither', x: '“I was trying to help you,” says {w}, and opens the door.' } }]] },
  mum: { x: 'You do not get as far as {w}. You get as far as {w}’s mother, who is eighty-one and has a biscuit tin.', say: '“How much does my child owe you? Speak up.”', o: [
    ['Tell her, and take it', { p: 1, r: -18, g: 0, t: 'She counted it twice', x: 'And told you your own mother would be ashamed. You have been told off by judges with less effect.' }],
    ['Say it is all sorted, and leave', { r: 35, fav: 1, g: 1, t: 'She gave you a sandwich', x: '{w} is waiting by your car, bright red, and owes you a good deal more than money.' }],
    ['Take half, and mend her gate', { p: .5, r: 22, g: 1, t: 'It had been bothering her', x: 'Two hinges and a drop of oil. She watches you do it, and says you missed a bit.' }]] },
  crisp: { x: '{w} has it ready. All of it, in an envelope, before you have sat down.', say: '“There you go. All there. Lovely to see you. Bye.”', o: [
    ['Take it and go', { p: 0, h: 8, g: 0, t: 'They were still warm', x: 'You try to spend one. It has two left-hand corners. {w} has moved.' }],
    ['Hold one up to the light', { roll: 7, by: 'eye', ok: { p: 1.1, r: 12, g: 1, t: 'The Queen is smiling', x: 'She should not be. {w} sighs and goes to get the real ones.' }, bad: { p: 0, h: 6, g: 0, t: 'Looked fine to you', x: 'It did not look fine to the man in the bank.' } }],
    ['Old notes. The ones you use yourself', { roll: 10, by: 'lean', ok: { p: 1, g: 1, t: 'Old notes', x: 'Soft, creased and real. You leave the envelope on the table.' }, bad: { p: .3, g: 0, t: 'A few old notes', x: 'All the real money went on the printer.' } }]] },
  driver: { x: '{w} is under a car with the engine running, and talks to you from there.', say: '“I can’t pay. I can drive, though. So can my mates. Better than yours can.”', o: [
    ['Take them on', { crew: ['r', 5], g: 1, t: 'Five new riders', x: 'They turn up at the lock-up the same night, in three cars, two of which are theirs.' }],
    ['Money, then a job', { roll: 12, by: 'talk', ok: { p: .6, crew: ['r', 3], g: 1, t: 'Both', x: 'They sell a gearbox to do it.' }, bad: { p: .3, g: 0, t: 'Not like that', x: '“Forget it, then.” You get some of the money and none of the drivers.' } }],
    ['Just the money', { p: .5, g: 1, t: 'Half of it', x: 'It has oil on it. It still spends.' }]] },
  tears: { x: '{w} is crying before you say anything. There is a letter from a hospital on the table, face up.', say: '“I didn’t want to tell you like this.”', o: [
    ['Read the letter', { roll: 9, by: 'eye', ok: { p: 1, r: 8, g: 1, t: 'It is for an animal hospital', x: 'The patient is called Biscuit and he has a sore paw. {w} stops crying quite quickly.' }, bad: { p: 0, r: 5, g: 0, t: 'You felt awful', x: 'You left some money. You actually left some money.' } }],
    ['Give them time', { roll: 10, by: 'luck', ok: { late: [1.3, 3, 'The hospital story was true. Paid in full, with a card'], r: 25, g: 1, t: 'You gave them time', x: '{w} holds on to your sleeve for a second.' }, bad: { g: 0, r: 6, t: 'You gave them time', x: 'On Saturday someone sees {w} on a jet ski.' } }],
    ['Take what is there', { p: .5, r: -10, g: 0, t: 'You took what was there', x: 'You read about it later, and it was half true.' }]] },
  boss: { ch: 3, x: 'It is a much nicer house than you expected. Someone takes your coat.', say: '“You must be the collector,” says {w}. “I don’t pay collectors. I pay whoever sent them.”', o: [
    ['Nobody sent me', { roll: 11, by: 'talk', ok: { p: 1.8, r: 30, g: 1, t: '“Then you must be the one they talk about.”', x: 'You get the money, a drink, and an introduction.', fav: 1 }, bad: { p: .5, g: 0, t: 'Shown out', x: 'You get an envelope and your coat, in that order.' } }],
    ['Sit in the good chair', { roll: 13, by: 'lean', ok: { p: 2, r: 20, h: 4, g: 1, t: 'They moved to the other chair', x: 'Nobody has done that in years. {w} pays double, half out of fear and half out of admiration.' }, bad: { h: 10, hurt: 2, g: 0, t: 'The man with your coat', x: 'He was not a butler.' } }],
    ['Leave a card', { late: [1.2, 2, 'The big house paid, by courier'], g: 1, t: 'You left a card', x: 'You do not have cards. You write it on the back of a betting slip. It works.' }]] },
};
const ROUND = {
  short: { x: 'The takings are light, for the third week running. {w}, behind the counter, will not look at you.', say: '“It’s been quiet.” It has not been quiet.', o: [
    ['Count it again, out loud', { roll: 9, by: 'eye', ok: { p: .35, r: 8, g: 1, t: 'It was in the kettle', x: 'Every week’s worth. {w} would like another chance and, all things considered, gets one.' }, bad: { p: 0, g: 0, t: 'It adds up', x: 'Or it adds up well enough. You still do not like it.' } }],
    ['Ask what is wrong', { roll: 8, by: 'talk', ok: { r: 25, late: [.5, 2, 'What went missing from the till came back'], g: 1, t: 'Somebody was leaning on them', x: 'Two lads from over the river. They will not be back, and {w} will never be short again.' }, bad: { r: 4, g: 0, t: '“Nothing.”', x: 'You leave it for now.' } }]] },
  inspector: { x: 'There is a man with a clipboard in the kitchen, looking at the fridge as though it has insulted him.', say: '“Are you the owner? There are eleven things wrong in here, and I have only done one wall.”', o: [
    ['Slip him something', { roll: 10, by: 'talk', ok: { p: -.1, r: 6, g: 1, t: 'Five stars', x: 'He finds that he was holding the clipboard upside down.' }, bad: { p: -.3, h: 9, g: 0, t: 'An honest one', x: 'There had to be one. He writes that down as number twelve.' } }],
    ['Fix the eleven things', { p: -.18, r: 18, g: 1, t: 'It is quite nice in here now', x: 'Takings go up. You resent this.' }]] },
  drunk: { x: 'Someone very large and very drunk is standing on the bar, singing.', say: 'The staff look at you. The customers look at you. He looks at you.', o: [
    ['Get him down', { roll: 11, by: 'lean', ok: { r: 20, g: 1, t: 'He came down', x: 'All at once. People clap. You are bought three drinks and pay for a table.' }, bad: { hurt: 2, r: -6, g: 0, t: 'He did not come down', x: 'You went up, briefly.' } }],
    ['Sing the next verse', { roll: 9, by: 'talk', ok: { r: 28, p: .15, g: 1, t: 'The whole room joined in', x: 'Best night they have had in there all year. He turns out to be a plumber and fixes the toilets.' }, bad: { r: 3, g: 0, t: 'Wrong song', x: 'He is very hurt. He gets down by himself, at least.' } }]] },
  envelope: { ch: 2, x: 'There is an envelope in with the takings that nobody can explain. It has your name on it and a lot of money in it.', say: 'No note.', o: [
    ['Keep it', { roll: 10, by: 'luck', ok: { p: .6, g: 1, t: 'Finders keepers', x: 'Nothing comes of it. You think about it for weeks.' }, bad: { p: .6, h: 15, g: 0, t: 'Marked', x: 'Every note is on a list, and the list is on a desk at the station.' } }],
    ['Find out who left it', { roll: 11, by: 'eye', ok: { fav: 2, r: 15, g: 1, t: 'A thank you', x: 'Somebody you helped once and forgot about. They have not forgotten. That is two favours.' }, bad: { p: 0, g: 0, t: 'Nobody knows', x: 'It is gone when you go back for it.' } }]] },
  kid: { x: 'A boy of about fourteen has been doing the till, and doing it well. He is {w}’s nephew. He should be at school.', say: '“School’s boring. This isn’t.”', o: [
    ['Send him back, and pay for his books', { p: -.08, r: 35, g: 1, t: 'He was good at maths', x: 'His teacher comes in on Friday to see who you are. She does not know what to say, so she says thank you.' }],
    ['Let him stay on', { p: .2, r: -20, g: 0, t: 'He is very good', x: 'He is also fourteen, and people have seen him in there.' }]] },
  wall: { ch: 2, x: 'Somebody has painted a name across your shutters in letters a yard high. It is not your name.', say: 'The paint is still wet.', o: [
    ['Find them', { roll: 10, by: 'run', ok: { r: 24, crew: ['r', 2], g: 1, t: 'Two lads and a ladder', x: 'You give them a brush and a tin of white. By midnight they have asked for a job.' }, bad: { r: -6, g: 0, t: 'Long gone', x: 'You find the ladder.' } }],
    ['Paint yours over it, bigger', { r: 14, h: 3, g: 1, t: 'Bigger', x: 'It can be seen from the railway.' }]] },
};
// What people say as they hand it over
const QUIP = {
  estate: ['“Milk’s gone up. So has everything else.”', 'Paid mostly in coins. It weighs a ton.', '“Someone’s nicked the charity box again. Wasn’t us.”', 'A lad holds the door for you and calls you sir.', '“You want a pasty? Go on. They’re only going in the bin.”'],
  terrace: ['The favourite fell at the first. Lovely.', '“He’s had every penny of his pension in here and he keeps smiling.”', 'Somebody won big and is asleep on the floor.', '“Quiet till the football. Then it was murder.”', 'The till sticks. You have to hit it.'],
  shops: ['Full house. You had to come in through the kitchen.', '“Table six sent it back. Table six can jog on.”', 'The chef wants a rise and a word, in that order.', 'A food critic came in. Nobody knew until the bill.', '“The lamb’s off. Tell people it’s off as in finished.”'],
  docks: ['Forty pallets in, thirty-eight on the sheet.', 'The forklift has gone in the water again.', '“Don’t ask about the smell.”', 'A ship’s cook bought all the onions.', 'Paid in three currencies.'],
  works: ['The dog has eaten part of the paperwork.', '“That one came in with the radio still on.”', 'Copper is up. Everybody is suddenly a plumber.', 'Someone tried to sell you your own van.', '“Mind the crusher. No, really.”'],
  night: ['The queue was round the corner by eleven.', 'You can still feel the bass in your teeth.', '“Two fights, one engagement. Same couple.”', 'Somebody left a shoe. Just the one.', 'The DJ would like to be paid in advance from now on.'],
  centre: ['A judge nodded at you. You nodded back.', '“Lord somebody lost his cufflinks and his temper.”', 'Nobody asks what anything costs. It is wonderful.', 'Two aldermen under one coat, very quiet.', 'The brandy alone paid for the month.'],
};
window.TALES = { DEBT, ROUND, QUIP };
})(typeof window === "undefined" ? globalThis : window);
