// Edit freely. Format: [question, a, b, c, d]. Keep 30 MCQs and 10 open questions.
export const mcq: string[][] = `
How would you describe our friendship?|Comfort food|A comedy show|A safe place|A surprise box
Which memory type do you like most?|Long talks|Silly moments|Little outings|Random chats
When we first talked, you thought I was|Quiet|Funny|A bit strange|Easy to talk to
Our friendship's superpower is|Laughing|Listening|Honesty|Showing up
What should our memory album have?|Photos|Voice notes|Screenshots|Tickets
A perfect catch-up is|Tea and talk|A long walk|A food trip|A phone call
If I were an emoji I'd be|😂|🥺|🙄|😎
Who takes longer to reply?|Me|You|Both|Depends on mood
In a zombie attack I would|Protect you|Run first|Crack jokes|Sleep through it
My cooking would be|Amazing|Edible|A risk|An emergency
We get one snack forever|Chocolate|Chips|Pani puri|Ice cream
My most likely crime against you|Bad jokes|Late replies|Teasing|Too many questions
A title you'd give me|Chief Joker|Overthinker|Good Listener|Drama Manager
Pick a moonlight plan|Stargazing|Music|Storytelling|Quiet time
A sweet surprise is|A letter|A song|A favourite snack|A kind message
The nicest thing to hear is|I'm proud of you|I'm here|Tell me more|Take your time
Pick our colour|Lavender|Blush pink|Midnight blue|Soft white
If we were in the sky, we'd be|Moon and star|Two comets|Clouds|A constellation
A song for us should feel|Calm|Happy|Nostalgic|Silly
On a bad day you prefer|Listening|Advice|Distraction|Space
You feel appreciated through|Words|Time|Help|Small gifts
When we disagree, what helps?|Talking it out|A short break|A sincere sorry|Writing it down
What matters most in friendship?|Trust|Respect|Honesty|Freedom
What should I do more?|Listen|Give space|Check in|Lighten the mood
A dream trip|Mountains|Beach|New city|Village stay
A future tradition|Yearly letter|Birthday call|Photo day|Food day
If we made something together|A scrapbook|A recipe|A playlist|A garden
In five years I hope we|Still laugh|Are both thriving|Have new stories|Stay honest
A time capsule needs|A letter|A photo|A joke|A wish
This little universe feels|Sweet|Funny|Surprising|A lot to take in
`.trim().split('\n').map(l => l.split('|'))
export const open: string[] = [
 "What's one memory with me that makes you smile?",
 "What's one funny moment you'll never forget?",
 "What do you appreciate about our friendship?",
 "If we could travel anywhere together, where would we go?",
 "What should we experience together someday?",
 "How do you feel about me? Share only what you're comfortable with.",
 "Where do you think I went wrong?",
 "Is there a behaviour of mine that hurt or bothered you?",
 "What could I do differently? It's fine to ask for space.",
 "Is there anything else you'd like to say to me?"]
