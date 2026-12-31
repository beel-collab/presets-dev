export interface EmojiGroup {
  id: string;
  name: string;
  /** One emoji on each line: the emoji, a plus when it has skin tones, its name, and more words to find it by. */
  list: string;
}

/* Every emoji up to version 15, without the family pictures that few systems draw. The names and search words come from Unicode:

UNICODE LICENSE V3

COPYRIGHT AND PERMISSION NOTICE

Copyright © 1991-2026 Unicode, Inc.

NOTICE TO USER: Carefully read the following legal agreement. BY
DOWNLOADING, INSTALLING, COPYING OR OTHERWISE USING DATA FILES, AND/OR
SOFTWARE, YOU UNEQUIVOCALLY ACCEPT, AND AGREE TO BE BOUND BY, ALL OF THE
TERMS AND CONDITIONS OF THIS AGREEMENT. IF YOU DO NOT AGREE, DO NOT
DOWNLOAD, INSTALL, COPY, DISTRIBUTE OR USE THE DATA FILES OR SOFTWARE.

Permission is hereby granted, free of charge, to any person obtaining a
copy of data files and any associated documentation (the "Data Files") or
software and any associated documentation (the "Software") to deal in the
Data Files or Software without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, and/or sell
copies of the Data Files or Software, and to permit persons to whom the
Data Files or Software are furnished to do so, provided that either (a)
this copyright and permission notice appear with all copies of the Data
Files or Software, or (b) this copyright and permission notice appear in
associated Documentation.

THE DATA FILES AND SOFTWARE ARE PROVIDED "AS IS", WITHOUT WARRANTY OF ANY
KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF
THIRD PARTY RIGHTS.

IN NO EVENT SHALL THE COPYRIGHT HOLDER OR HOLDERS INCLUDED IN THIS NOTICE
BE LIABLE FOR ANY CLAIM, OR ANY SPECIAL INDIRECT OR CONSEQUENTIAL DAMAGES,
OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS,
WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION,
ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THE DATA
FILES OR SOFTWARE.

Except as contained in this notice, the name of a copyright holder shall
not be used in advertising or otherwise to promote the sale, use or other
dealings in these Data Files or Software without prior written
authorization of the copyright holder.
*/
export const emojiGroups: EmojiGroup[] = [
  {
    id: "smileys",
    name: "Smileys",
    list: `😀 grinning face|cheerful cheery grin happy laugh nice smile
😃 grinning face with big eyes|awesome grin happy mouth open smile smiling
😄 grinning face with smiling eyes|eye grin happy laugh lol mouth open
😁 beaming face with smiling eyes|eye grin grinning happy nice smile teeth
😆 grinning squinting face|closed eyes haha hahaha happy laugh lol
😅 grinning face with sweat|cold dejected excited mouth nervous open smile
🤣 rolling on the floor laughing|crying face funny haha happy hehe hilarious
😂 face with tears of joy|crying feels funny haha happy hehe hilarious
🙂 slightly smiling face|happy smile
🙃 upside-down face|hehe smile
🫠 melting face|disappear dissolve embarrassed haha heat hot liquid
😉 winking face|flirt heartbreaker sexy slide tease wink winks
😊 smiling face with smiling eyes|blush eye glad satisfied smile
😇 smiling face with halo|angel angelic angels blessed fairy fairytale fantasy
🥰 smiling face with hearts|3 adore crush heart ily love romance
😍 smiling face with heart-eyes|143 bae eye feels hearts ily kisses
🤩 star-struck|excited eyes face grinning smile starry-eyed wow
😘 face blowing a kiss|adorbs bae flirt heart ily love lover
😗 kissing face|143 date dating flirt ily kiss love
☺️ smiling face|happy outlined relaxed smile
😚 kissing face with closed eyes|143 bae blush date dating eye flirt
😙 kissing face with smiling eyes|143 closed date dating eye flirt ily
🥲 smiling face with tear|glad grateful happy joy pain proud relieved
😋 face savoring food|delicious eat full hungry savor smile smiling
😛 face with tongue|awesome cool nice party stuck-out sweet
😜 winking face with tongue|crazy epic eye funny joke loopy nutty
🤪 zany face|crazy eye eyes goofy large small
😝 squinting face with tongue|closed eye eyes gross horrible omg stuck-out
🤑 money-mouth face|paid
🤗 smiling face with open hands|hug hugging
🤭 face with hand over mouth|giggle giggling oops realization secret shock sudden
🫢 face with open eyes and hand over mouth|amazement awe disbelief embarrass gasp omg quiet
🫣 face with peeking eye|captivated embarrass hide hiding peek peep scared
🤫 shushing face|quiet shh shush
🤔 thinking face|chin consider hmm ponder pondering wondering
🫡 saluting face|good luck ma’am ok respect salute sir
🤐 zipper-mouth face|keep quiet secret shut zip
🤨 face with raised eyebrow|disapproval disbelief distrust emoji hmm mild skeptic
😐 neutral face|awkward blank deadpan expressionless fine jealous meh
😑 expressionless face|awkward dead fine inexpressive jealous meh not
😶 face without mouth|awkward blank expressionless mouthless mute quiet secret
🫥 dotted line face|depressed disappear hidden hide introvert invisible meh
😶‍🌫️ face in clouds|absentminded fog head
😏 smirking face|boss dapper flirt homie kidding leer shade
😒 unamused face|bored fine jealous jel jelly pissed smh
🙄 face with rolling eyes|eyeroll shade ugh whatever
😬 grimacing face|awk awkward dentist grimace grinning smile smiling
😮‍💨 face exhaling|blow blowing exhale exhausted gasp groan relief
🤥 lying face|liar lie pinocchio
🫨 shaking face|crazy daze earthquake omg panic shock surprise
😌 relieved face|calm peace relief zen
😔 pensive face|awful bored dejected died disappointed losing lost
😪 sleepy face|crying good night sad sleep sleeping tired
🤤 drooling face
😴 sleeping face|bed bedtime good goodnight nap night sleep
😷 face with medical mask|cold dentist dermatologist doctor dr germs medicine
🤒 face with thermometer|ill sick
🤕 face with head-bandage|hurt injury ouch
🤢 nauseated face|gross nasty sick vomit
🤮 face vomiting|barf ew gross puke sick spew throw
🤧 sneezing face|fever flu gesundheit sick sneeze
🥵 hot face|dying feverish heat panting red-faced stroke sweating
🥶 cold face|blue blue-faced freezing frostbite icicles subzero teeth
🥴 woozy face|dizzy drunk eyes intoxicated mouth tipsy uneven
😵 face with crossed-out eyes|dead dizzy feels knocked sick tired
😵‍💫 face with spiral eyes|confused dizzy hypnotized omg smiley trouble whoa
🤯 exploding head|blown explode mind mindblown no shocked way
🤠 cowboy hat face|cowgirl
🥳 partying face|bday birthday celebrate celebration excited happy hat
🥸 disguised face|disguise eyebrow glasses incognito moustache mustache nose
😎 smiling face with sunglasses|awesome beach bright bro chilling cool rad
🤓 nerd face|brainy clever expert geek gifted glasses intelligent
🧐 face with monocle|classy fancy rich stuffy wealthy
😕 confused face|befuddled confusing dunno frown hm meh not
🫤 face with diagonal mouth|confused confusion disappointed doubt doubtful frustrated frustration
😟 worried face|anxious butterflies nerves nervous sad stress stressed
🙁 slightly frowning face|frown sad
☹️ frowning face|frown sad
😮 face with open mouth|believe forgot omg shocked surprised sympathy unbelievable
😯 hushed face|epic omg stunned surprised whoa woah
😲 astonished face|cost no omg shocked totally way
😳 flushed face|amazed awkward crazy dazed dead disbelief embarrassed
🥺 pleading face|begging big eyes mercy not please pretty
🥹 face holding back tears|admiration aww cry embarrassed feelings grateful gratitude
😦 frowning face with open mouth|caught frown guard scared scary surprise what
😧 anguished face|forgot scared scary stressed surprise unhappy what
😨 fearful face|afraid anxious blame fear scared worried
😰 anxious face with sweat|blue cold eek mouth nervous open rushed
😥 sad but relieved face|anxious call close complicated disappointed not sweat
😢 crying face|awful cry feels miss sad tear triste
😭 loudly crying face|bawling cry sad sob tear tears unhappy
😱 face screaming in fear|epic fearful munch scared scream screamer shocked
😖 confounded face|annoyed confused cringe distraught feels frustrated mad
😣 persevering face|concentrate concentration focus headache persevere
😞 disappointed face|awful blame dejected fail losing sad unhappy
😓 downcast face with sweat|close cold feels headache nervous sad scared
😩 weary face|crying fail feels hungry mad nooo sad
😫 tired face|cost feels nap sad sneeze
🥱 yawning face|bedtime bored goodnight nap night sleep sleepy
😤 face with steam from nose|anger angry feels fume fuming furious fury
😡 enraged face|anger angry feels mad maddening pouting rage
😠 angry face|anger blame feels frustrated mad maddening rage
🤬 face with symbols on mouth|censor cursing cussing mad pissed swearing
😈 smiling face with horns|demon devil evil fairy fairytale fantasy purple
👿 angry face with horns|demon devil evil fairy fairytale fantasy imp
💀 skull|body dead death face fairy fairytale i’m
☠️ skull and crossbones|bone dead death face monster
💩 pile of poo|bs comic doo dung face fml monster
🤡 clown face
👹 ogre|creature devil face fairy fairytale fantasy mask
👺 goblin|angry creature face fairy fairytale fantasy mask
👻 ghost|boo creature excited face fairy fairytale fantasy
👽 alien|creature extraterrestrial face fairy fairytale fantasy monster
👾 alien monster|creature extraterrestrial face fairy fairytale fantasy game
🤖 robot|face monster
😺 grinning cat|animal face mouth open smile smiling
😸 grinning cat with smiling eyes|animal eye face grin smile
😹 cat with tears of joy|animal face laugh laughing lol tear
😻 smiling cat with heart-eyes|animal eye face love smile
😼 cat with wry smile|animal face ironic
😽 kissing cat|animal closed eye eyes face kiss
🙀 weary cat|animal face oh surprised
😿 crying cat|animal cry face sad tear
😾 pouting cat|animal face
🙈 see-no-evil monkey|embarrassed face forbidden forgot gesture hide omg
🙉 hear-no-evil monkey|animal ears face forbidden gesture listen not
🙊 speak-no-evil monkey|animal face forbidden gesture not oops prohibited
💌 love letter|heart mail romance valentine
💘 heart with arrow|143 adorbs cupid date emotion ily love
💝 heart with ribbon|143 anniversary emotion ily kisses valentine xoxo
💖 sparkling heart|143 emotion excited good ily kisses morning
💗 growing heart|143 emotion excited heartpulse ily kisses muah
💓 beating heart|143 cardio emotion heartbeat ily love pulsating
💞 revolving hearts|143 adorbs anniversary emotion heart
💕 two hearts|143 anniversary date dating emotion heart ily
💟 heart decoration|143 emotion hearth purple white
❣️ heart exclamation|bang heavy mark punctuation
💔 broken heart|break crushed emotion heartbroken lonely sad
❤️‍🔥 heart on fire|burn love lust sacred
❤️‍🩹 mending heart|healthier improving recovering recuperating well
❤️ red heart|emotion love
🩷 pink heart|143 adorable cute emotion ily like love
🧡 orange heart|143
💛 yellow heart|143 cardiac emotion ily love
💚 green heart|143 emotion ily love romantic
💙 blue heart|143 emotion ily love romance
🩵 light blue heart|143 cute cyan emotion ily like love
💜 purple heart|143 bestest emotion ily love
🤎 brown heart|143
🖤 black heart|evil wicked
🩶 grey heart|143 emotion gray ily love silver slate
🤍 white heart|143
💋 kiss mark|dating emotion heart kissing lips romance sexy
💯 hundred points|100 a+ agree clearly definitely faithful fleek
💢 anger symbol|angry comic mad upset
💥 collision|bomb boom collide comic explode
💫 dizzy|comic shining shooting star stars
💦 sweat droplets|comic drip droplet drops splashing squirt water
💨 dashing away|cloud comic dash fart fast go gone
🕳️ hole
💬 speech balloon|bubble comic dialog message sms talk text
👁️‍🗨️ eye in speech bubble|balloon witness
🗨️ left speech bubble|balloon dialog
🗯️ right anger bubble|angry balloon mad
💭 thought balloon|bubble cartoon cloud comic daydream decisions dream
💤 zzz|comic good goodnight night sleep sleeping sleepy`,
  },
  {
    id: "people",
    name: "People",
    list: `👋+ waving hand|bye cya g2g greetings gtg hello hey
🤚+ raised back of hand|backhand
🖐️+ hand with fingers splayed|finger raised stop
✋+ raised hand|5 five high stop
🖖+ vulcan salute|finger hand hands
🫱+ rightwards hand|handshake hold reach right rightward shake
🫲+ leftwards hand|handshake hold left leftward reach shake
🫳+ palm down hand|dismiss drop dropped pick shoo up
🫴+ palm up hand|beckon catch come hold know lift me
🫷+ leftwards pushing hand|block five halt high hold leftward pause
🫸+ rightwards pushing hand|block five halt high hold pause push
👌+ ok hand|awesome bet dope fleek fosho got gotcha
🤌+ pinched fingers|gesture hand hold huh interrogation patience relax
🤏+ pinching hand|amount bit fingers little small sort
✌️+ victory hand|peace v
🤞+ crossed fingers|cross finger hand luck
🫰+ hand with index finger and thumb crossed|<3 expensive heart love money snap
🤟+ love-you gesture|fingers hand ily three
🤘+ sign of the horns|finger hand rock-on
🤙+ call me hand|hang loose shaka
👈+ backhand index pointing left|finger hand point
👉+ backhand index pointing right|finger hand point
👆+ backhand index pointing up|finger hand point
🖕+ middle finger|hand
👇+ backhand index pointing down|finger hand point
☝️+ index pointing up|finger hand point this
🫵+ index pointing at the viewer|finger hand poke you
👍+ thumbs up|+1 good hand like thumb yes
👎+ thumbs down|-1 bad dislike good hand no nope
✊+ raised fist|clenched hand punch solidarity
👊+ oncoming fist|absolutely agree boom bro bruh bump clenched
🤛+ left-facing fist|leftwards
🤜+ right-facing fist|rightwards
👏+ clapping hands|applause approval awesome clap congrats congratulations excited
🙌+ raising hands|celebration gesture hand hooray praise raised
🫶+ heart hands|<3 love you
👐+ open hands|hand hug jazz swerve
🤲+ palms up together|cupped dua hands pray prayer wish
🤝+ handshake|agreement deal hand meeting shake
🙏+ folded hands|appreciate ask beg blessed bow cmon five
✍️+ writing hand|write
💅+ nail polish|bored care cosmetics done makeup manicure whatever
🤳+ selfie|camera phone
💪+ flexed biceps|arm beast bench bodybuilder bro curls flex
🦾 mechanical arm|accessibility prosthetic
🦿 mechanical leg|accessibility prosthetic
🦵+ leg|bent foot kick knee limb
🦶+ foot|ankle feet kick stomp
👂+ ear|body ears hear hearing listen listening sound
🦻+ ear with hearing aid|accessibility hard
👃+ nose|body noses nosey odor smell smells
🧠 brain|intelligent smart
🫀 anatomical heart|beat cardiology heartbeat organ pulse real red
🫁 lungs|breath breathe exhalation inhalation lung organ respiration
🦷 tooth|dentist pearly teeth white
🦴 bone|bones dog skeleton wishbone
👀 eyes|body eye face googly look looking omg
👁️ eye|1 body one
👅 tongue|body lick slurp
👄 mouth|beauty body kiss kissing lips lipstick
🫦 biting lip|anxious bite fear flirt flirting kiss lipstick
👶+ baby|babies children goo infant newborn pregnant young
🧒+ child|bright-eyed grandchild kid young younger
👦+ boy|bright-eyed child grandson kid son young younger
👧+ girl|bright-eyed child daughter granddaughter kid virgo young
🧑+ person|adult
👱+ person: blond hair|blond-haired human
👨+ man|adult bro
🧔+ person: beard|bearded whiskers
🧔‍♂️+ man: beard|bearded whiskers
🧔‍♀️+ woman: beard|bearded whiskers
👨‍🦰+ man: red hair
👨‍🦱+ man: curly hair
👨‍🦳+ man: white hair
👨‍🦲+ man: bald
👩+ woman|adult lady
👩‍🦰+ woman: red hair
🧑‍🦰+ person: red hair
👩‍🦱+ woman: curly hair
🧑‍🦱+ person: curly hair
👩‍🦳+ woman: white hair
🧑‍🦳+ person: white hair
👩‍🦲+ woman: bald
🧑‍🦲+ person: bald
👱‍♀️+ woman: blond hair|blond-haired blonde
👱‍♂️+ man: blond hair|blond-haired
🧓+ older person|adult elderly grandparent old wise
👴+ old man|adult bald elderly gramps grandfather grandpa wise
👵+ old woman|adult elderly grandma grandmother granny lady wise
🙍+ person frowning|annoyed disappointed disgruntled disturbed frown frustrated gesture
🙍‍♂️+ man frowning|annoyed disappointed disgruntled disturbed frown frustrated gesture
🙍‍♀️+ woman frowning|annoyed disappointed disgruntled disturbed frown frustrated gesture
🙎+ person pouting|disappointed downtrodden frown grimace scowl sulk upset
🙎‍♂️+ man pouting|disappointed downtrodden frown grimace scowl sulk upset
🙎‍♀️+ woman pouting|disappointed downtrodden frown grimace scowl sulk upset
🙅+ person gesturing no|forbidden gesture hand not prohibit
🙅‍♂️+ man gesturing no|forbidden gesture hand not prohibit
🙅‍♀️+ woman gesturing no|forbidden gesture hand not prohibit
🙆+ person gesturing ok|exercise gesture hand omg
🙆‍♂️+ man gesturing ok|exercise gesture hand omg
🙆‍♀️+ woman gesturing ok|exercise gesture hand omg
💁+ person tipping hand|fetch flick flip gossip sarcasm sarcastic sassy
💁‍♂️+ man tipping hand|fetch flick flip gossip sarcasm sarcastic sassy
💁‍♀️+ woman tipping hand|fetch flick flip gossip sarcasm sarcastic sassy
🙋+ person raising hand|gesture here know me pick question raise
🙋‍♂️+ man raising hand|gesture here know me pick question raise
🙋‍♀️+ woman raising hand|gesture here know me pick question raise
🧏+ deaf person|accessibility ear gesture hear
🧏‍♂️+ deaf man|accessibility ear gesture hear
🧏‍♀️+ deaf woman|accessibility ear gesture hear
🙇+ person bowing|apology ask beg bow favor forgive gesture
🙇‍♂️+ man bowing|apology ask beg bow favor forgive gesture
🙇‍♀️+ woman bowing|apology ask beg bow favor forgive gesture
🤦+ person facepalming|again bewilder disbelief exasperation facepalm no not
🤦‍♂️+ man facepalming|again bewilder disbelief exasperation facepalm no not
🤦‍♀️+ woman facepalming|again bewilder disbelief exasperation facepalm no not
🤷+ person shrugging|doubt dunno guess idk ignorance indifference knows
🤷‍♂️+ man shrugging|doubt dunno guess idk ignorance indifference knows
🤷‍♀️+ woman shrugging|doubt dunno guess idk ignorance indifference knows
🧑‍⚕️+ health worker|doctor healthcare nurse therapist
👨‍⚕️+ man health worker|doctor healthcare nurse therapist
👩‍⚕️+ woman health worker|doctor healthcare nurse therapist
🧑‍🎓+ student|graduate
👨‍🎓+ man student|graduate
👩‍🎓+ woman student|graduate
🧑‍🏫+ teacher|instructor lecturer professor
👨‍🏫+ man teacher|instructor lecturer professor
👩‍🏫+ woman teacher|instructor lecturer professor
🧑‍⚖️+ judge|justice law scales
👨‍⚖️+ man judge|justice law scales
👩‍⚖️+ woman judge|justice law scales
🧑‍🌾+ farmer|gardener rancher
👨‍🌾+ man farmer|gardener rancher
👩‍🌾+ woman farmer|gardener rancher
🧑‍🍳+ cook|chef
👨‍🍳+ man cook|chef
👩‍🍳+ woman cook|chef
🧑‍🔧+ mechanic|electrician plumber tradesperson
👨‍🔧+ man mechanic|electrician plumber tradesperson
👩‍🔧+ woman mechanic|electrician plumber tradesperson
🧑‍🏭+ factory worker|assembly industrial
👨‍🏭+ man factory worker|assembly industrial
👩‍🏭+ woman factory worker|assembly industrial
🧑‍💼+ office worker|architect business manager white-collar
👨‍💼+ man office worker|architect business manager white-collar
👩‍💼+ woman office worker|architect business manager white-collar
🧑‍🔬+ scientist|biologist chemist engineer mathematician physicist
👨‍🔬+ man scientist|biologist chemist engineer mathematician physicist
👩‍🔬+ woman scientist|biologist chemist engineer mathematician physicist
🧑‍💻+ technologist|coder computer developer inventor software
👨‍💻+ man technologist|coder computer developer inventor software
👩‍💻+ woman technologist|coder computer developer inventor software
🧑‍🎤+ singer|actor entertainer rock rockstar star
👨‍🎤+ man singer|actor entertainer rock rockstar star
👩‍🎤+ woman singer|actor entertainer rock rockstar star
🧑‍🎨+ artist|palette
👨‍🎨+ man artist|palette
👩‍🎨+ woman artist|palette
🧑‍✈️+ pilot|plane
👨‍✈️+ man pilot|plane
👩‍✈️+ woman pilot|plane
🧑‍🚀+ astronaut|rocket space
👨‍🚀+ man astronaut|rocket space
👩‍🚀+ woman astronaut|rocket space
🧑‍🚒+ firefighter|fire firetruck
👨‍🚒+ man firefighter|fire firetruck
👩‍🚒+ woman firefighter|fire firetruck
👮+ police officer|apprehend arrest citation cop law over pulled
👮‍♂️+ man police officer|apprehend arrest citation cop law over pulled
👮‍♀️+ woman police officer|apprehend arrest citation cop law over pulled
🕵️+ detective|sleuth spy
🕵️‍♂️+ man detective|sleuth spy
🕵️‍♀️+ woman detective|sleuth spy
💂+ guard|buckingham helmet london palace
💂‍♂️+ man guard|buckingham helmet london palace
💂‍♀️+ woman guard|buckingham helmet london palace
🥷+ ninja|assassin fight fighter hidden person secret skills
👷+ construction worker|build fix hardhat hat man person rebuild
👷‍♂️+ man construction worker|build fix hardhat hat rebuild remodel repair
👷‍♀️+ woman construction worker|build fix hardhat hat man rebuild remodel
🫅+ person with crown|monarch noble regal royal royalty
🤴+ prince|crown fairy fairytale fantasy king royal royalty
👸+ princess|crown fairy fairytale fantasy queen royal royalty
👳+ person wearing turban
👳‍♂️+ man wearing turban
👳‍♀️+ woman wearing turban
👲+ person with skullcap|cap chinese gua guapi hat mao pi
🧕+ woman with headscarf|bandana head hijab kerchief mantilla tichel
🤵+ person in tuxedo|formal wedding
🤵‍♂️+ man in tuxedo|formal groom wedding
🤵‍♀️+ woman in tuxedo|formal wedding
👰+ person with veil|wedding
👰‍♂️+ man with veil|wedding
👰‍♀️+ woman with veil|bride wedding
🤰+ pregnant woman
🫃+ pregnant man|belly bloated full overeat
🫄+ pregnant person|belly bloated full overeat stuffed
🤱+ breast-feeding|baby mom mother nursing woman
👩‍🍼+ woman feeding baby|feed mom mother nanny newborn nursing
👨‍🍼+ man feeding baby|dad father feed nanny newborn nursing
🧑‍🍼+ person feeding baby|feed nanny newborn nursing parent
👼+ baby angel|church face fairy fairytale fantasy tale
🎅+ santa claus|celebration christmas fairy fantasy father holiday merry
🤶+ mrs. claus|celebration christmas fairy fantasy holiday merry mother
🧑‍🎄+ mx claus|celebration christmas fairy fantasy holiday merry santa
🦸+ superhero|good hero superpower
🦸‍♂️+ man superhero|good hero superpower
🦸‍♀️+ woman superhero|good hero heroine superpower
🦹+ supervillain|bad criminal evil superpower villain
🦹‍♂️+ man supervillain|bad criminal evil superpower villain
🦹‍♀️+ woman supervillain|bad criminal evil superpower villain
🧙+ mage|fantasy magic play sorcerer sorceress sorcery spell
🧙‍♂️+ man mage|fantasy magic play sorcerer sorceress sorcery spell
🧙‍♀️+ woman mage|fantasy magic play sorcerer sorceress sorcery spell
🧚+ fairy|fairytale fantasy myth person pixie tale wings
🧚‍♂️+ man fairy|fairytale fantasy myth oberon person pixie puck
🧚‍♀️+ woman fairy|fairytale fantasy myth person pixie tale titania
🧛+ vampire|blood dracula fangs halloween scary supernatural teeth
🧛‍♂️+ man vampire|blood fangs halloween scary supernatural teeth undead
🧛‍♀️+ woman vampire|blood fangs halloween scary supernatural teeth undead
🧜+ merperson|creature fairytale folklore ocean sea siren trident
🧜‍♂️+ merman|creature fairytale folklore neptune ocean poseidon sea
🧜‍♀️+ mermaid|creature fairytale folklore merwoman ocean sea siren
🧝+ elf|elves enchantment fantasy folklore magic magical myth
🧝‍♂️+ man elf|elves enchantment fantasy folklore magic magical myth
🧝‍♀️+ woman elf|elves enchantment fantasy folklore magic magical myth
🧞 genie|djinn fantasy jinn lamp myth rub wishes
🧞‍♂️ man genie|djinn fantasy jinn lamp myth rub wishes
🧞‍♀️ woman genie|djinn fantasy jinn lamp myth rub wishes
🧟 zombie|apocalypse dead halloween horror scary undead walking
🧟‍♂️ man zombie|apocalypse dead halloween horror scary undead walking
🧟‍♀️ woman zombie|apocalypse dead halloween horror scary undead walking
🧌 troll|fairy fantasy monster tale trolling
💆+ person getting massage|face headache relax relaxing salon soothe spa
💆‍♂️+ man getting massage|face headache relax relaxing salon soothe spa
💆‍♀️+ woman getting massage|face headache relax relaxing salon soothe spa
💇+ person getting haircut|barber beauty chop cosmetology cut groom hair
💇‍♂️+ man getting haircut|barber beauty chop cosmetology cut groom hair
💇‍♀️+ woman getting haircut|barber beauty chop cosmetology cut groom hair
🚶+ person walking|amble gait hike man pace pedestrian stride
🚶‍♂️+ man walking|amble gait hike pace pedestrian stride stroll
🚶‍♀️+ woman walking|amble gait hike man pace pedestrian stride
🧍+ person standing|stand
🧍‍♂️+ man standing|stand
🧍‍♀️+ woman standing|stand
🧎+ person kneeling|kneel knees
🧎‍♂️+ man kneeling|kneel knees
🧎‍♀️+ woman kneeling|kneel knees
🧑‍🦯+ person with white cane|accessibility blind probing
👨‍🦯+ man with white cane|accessibility blind probing
👩‍🦯+ woman with white cane|accessibility blind probing
🧑‍🦼+ person in motorized wheelchair|accessibility
👨‍🦼+ man in motorized wheelchair|accessibility
👩‍🦼+ woman in motorized wheelchair|accessibility
🧑‍🦽+ person in manual wheelchair|accessibility
👨‍🦽+ man in manual wheelchair|accessibility
👩‍🦽+ woman in manual wheelchair|accessibility
🏃+ person running|fast hurry marathon move quick race racing
🏃‍♂️+ man running|fast hurry marathon move quick race racing
🏃‍♀️+ woman running|fast hurry marathon move quick race racing
💃+ woman dancing|dance dancer elegant festive flair flamenco groove
🕺+ man dancing|dance dancer elegant festive flair flamenco groove
🕴️+ person in suit levitating|business
👯 people with bunny ears|bestie bff counterpart dancer double ear identical
👯‍♂️ men with bunny ears|bestie bff counterpart dancer double ear identical
👯‍♀️ women with bunny ears|bestie bff counterpart dancer double ear identical
🧖+ person in steamy room|day luxurious pamper relax sauna spa steam
🧖‍♂️+ man in steamy room|day luxurious pamper relax sauna spa steam
🧖‍♀️+ woman in steamy room|day luxurious pamper relax sauna spa steam
🧗+ person climbing|climb climber mountain rock scale up
🧗‍♂️+ man climbing|climb climber mountain rock scale up
🧗‍♀️+ woman climbing|climb climber mountain rock scale up
🤺 person fencing|fencer sword
🏇+ horse racing|jockey racehorse riding sport
⛷️ skier|ski snow
🏂+ snowboarder|ski snow snowboard sport
🏌️+ person golfing|ball birdie caddy driving golf green pga
🏌️‍♂️+ man golfing|ball birdie caddy driving golf green pga
🏌️‍♀️+ woman golfing|ball birdie caddy driving golf green pga
🏄+ person surfing|beach ocean sport surf surfer swell waves
🏄‍♂️+ man surfing|beach ocean sport surf surfer swell waves
🏄‍♀️+ woman surfing|beach ocean person sport surf surfer swell
🚣+ person rowing boat|canoe cruise fishing lake oar paddle raft
🚣‍♂️+ man rowing boat|canoe cruise fishing lake oar paddle raft
🚣‍♀️+ woman rowing boat|canoe cruise fishing lake oar paddle raft
🏊+ person swimming|freestyle sport swim swimmer triathlon
🏊‍♂️+ man swimming|freestyle sport swim swimmer triathlon
🏊‍♀️+ woman swimming|freestyle man sport swim swimmer triathlon
⛹️+ person bouncing ball|athletic basketball championship dribble net player throw
⛹️‍♂️+ man bouncing ball|athletic basketball championship dribble net player throw
⛹️‍♀️+ woman bouncing ball|athletic basketball championship dribble net player throw
🏋️+ person lifting weights|barbell bodybuilder deadlift lifter powerlifting weight weightlifter
🏋️‍♂️+ man lifting weights|barbell bodybuilder deadlift lifter powerlifting weight weightlifter
🏋️‍♀️+ woman lifting weights|barbell bodybuilder deadlift lifter powerlifting weight weightlifter
🚴+ person biking|bicycle bicyclist bike cycle cyclist riding sport
🚴‍♂️+ man biking|bicycle bicyclist bike cycle cyclist riding sport
🚴‍♀️+ woman biking|bicycle bicyclist bike cycle cyclist riding sport
🚵+ person mountain biking|bicycle bicyclist bike cycle cyclist riding sport
🚵‍♂️+ man mountain biking|bicycle bicyclist bike cycle cyclist riding sport
🚵‍♀️+ woman mountain biking|bicycle bicyclist bike cycle cyclist riding sport
🤸+ person cartwheeling|active cartwheel excited flip gymnastics happy somersault
🤸‍♂️+ man cartwheeling|active cartwheel excited flip gymnastics happy somersault
🤸‍♀️+ woman cartwheeling|active cartwheel excited flip gymnastics happy somersault
🤼 people wrestling|combat duel grapple ring tournament wrestle
🤼‍♂️ men wrestling|combat duel grapple ring tournament wrestle
🤼‍♀️ women wrestling|combat duel grapple ring tournament wrestle
🤽+ person playing water polo|sport swimming waterpolo
🤽‍♂️+ man playing water polo|sport swimming waterpolo
🤽‍♀️+ woman playing water polo|sport swimming waterpolo
🤾+ person playing handball|athletics ball catch chuck hurl lob pitch
🤾‍♂️+ man playing handball|athletics ball catch chuck hurl lob pitch
🤾‍♀️+ woman playing handball|athletics ball catch chuck hurl lob pitch
🤹+ person juggling|act balance balancing handle juggle manage multitask
🤹‍♂️+ man juggling|act balance balancing handle juggle manage multitask
🤹‍♀️+ woman juggling|act balance balancing handle juggle manage multitask
🧘+ person in lotus position|cross legged legs meditation peace relax serenity
🧘‍♂️+ man in lotus position|cross legged legs meditation peace relax serenity
🧘‍♀️+ woman in lotus position|cross legged legs meditation peace relax serenity
🛀+ person taking bath|bathtub tub
🛌+ person in bed|bedtime good goodnight hotel nap night sleep
🧑‍🤝‍🧑+ people holding hands|bae bestie bff couple dating flirt friends
👭+ women holding hands|bae bestie bff couple dating flirt friends
👫+ woman and man holding hands|bae bestie bff couple dating flirt friends
👬+ men holding hands|bae bestie bff boys brothers couple dating
💏+ kiss|anniversary babe bae couple date dating heart
👩‍❤️‍💋‍👨+ kiss: woman, man
👨‍❤️‍💋‍👨+ kiss: man, man
👩‍❤️‍💋‍👩+ kiss: woman, woman
💑+ couple with heart|anniversary babe bae dating kiss love person
👩‍❤️‍👨+ couple with heart: woman, man
👨‍❤️‍👨+ couple with heart: man, man
👩‍❤️‍👩+ couple with heart: woman, woman
👪 family|child
🗣️ speaking head|face silhouette speak
👤 bust in silhouette|mysterious shadow
👥 busts in silhouette|bff bust everyone friend friends people
🫂 people hugging|comfort embrace farewell friendship goodbye hello hug
👣 footprints|barefoot clothing footprint omw print walk`,
  },
  {
    id: "nature",
    name: "Animals and nature",
    list: `🐵 monkey face|animal banana
🐒 monkey|animal banana
🦍 gorilla|animal
🦧 orangutan|animal ape monkey
🐶 dog face|adorbs animal pet puppies puppy
🐕 dog|animal animals dogs pet
🦮 guide dog|accessibility animal blind
🐕‍🦺 service dog|accessibility animal assistance
🐩 poodle|animal dog fluffy
🐺 wolf|animal face
🦊 fox|animal face
🦝 raccoon|animal curious sly
🐱 cat face|animal kitten kitty pet
🐈 cat|animal animals cats kitten pet
🐈‍⬛ black cat|animal feline halloween meow unlucky
🦁 lion|alpha animal face leo mane order rawr
🐯 tiger face|animal big cat predator
🐅 tiger|animal big cat predator zoo
🐆 leopard|animal big cat predator zoo
🐴 horse face|animal dressage equine farm horses
🫎 moose|alces animal antlers elk mammal
🫏 donkey|animal ass burro hinny mammal mule stubborn
🐎 horse|animal equestrian farm racehorse racing
🦄 unicorn|face
🦓 zebra|animal stripe
🦌 deer|animal
🦬 bison|animal buffalo herd wisent
🐮 cow face|animal farm milk moo
🐂 ox|animal animals bull farm taurus zodiac
🐃 water buffalo|animal zoo
🐄 cow|animal animals farm milk moo
🐷 pig face|animal bacon farm pork
🐖 pig|animal bacon farm pork sow
🐗 boar|animal pig
🐽 pig nose|animal face farm smell snout
🐏 ram|animal aries horns male sheep zodiac zoo
🐑 ewe|animal baa farm female fluffy lamb sheep
🐐 goat|animal capricorn farm milk zodiac
🐪 camel|animal desert dromedary hump one
🐫 two-hump camel|animal bactrian desert
🦙 llama|alpaca animal guanaco vicuña wool
🦒 giraffe|animal spots
🐘 elephant|animal
🦣 mammoth|animal extinction large tusk wooly
🦏 rhinoceros|animal
🦛 hippopotamus|animal hippo
🐭 mouse face|animal
🐁 mouse|animal animals
🐀 rat|animal
🐹 hamster|animal face pet
🐰 rabbit face|animal bunny pet
🐇 rabbit|animal bunny pet
🐿️ chipmunk|animal squirrel
🦫 beaver|animal dam teeth
🦔 hedgehog|animal spiny
🦇 bat|animal vampire
🐻 bear|animal face grizzly growl honey
🐻‍❄️ polar bear|animal arctic white
🐨 koala|animal australia bear down face marsupial under
🐼 panda|animal bamboo face
🦥 sloth|lazy slow
🦦 otter|animal fishing playful
🦨 skunk|animal stink
🦘 kangaroo|animal joey jump marsupial
🦡 badger|animal honey pester
🐾 paw prints|feet paws print
🦃 turkey|bird gobble thanksgiving
🐔 chicken|animal bird ornithology
🐓 rooster|animal bird ornithology
🐣 hatching chick|animal baby bird egg
🐤 baby chick|animal bird ornithology
🐥 front-facing baby chick|animal bird newborn ornithology
🐦 bird|animal ornithology
🐧 penguin|animal antarctica bird ornithology
🕊️ dove|bird fly ornithology peace
🦅 eagle|animal bird ornithology
🦆 duck|animal bird ornithology
🦢 swan|animal bird cygnet duckling ornithology ugly
🦉 owl|animal bird ornithology wise
🦤 dodo|animal bird extinction large ornithology
🪶 feather|bird flight light plumage
🦩 flamingo|animal bird flamboyant ornithology tropical
🦚 peacock|animal bird colorful ornithology ostentatious peahen pretty
🦜 parrot|animal bird ornithology pirate talk
🪽 wing|angelic ascend aviation bird fly flying heavenly
🐦‍⬛ black bird|animal beak caw corvid crow ornithology raven
🪿 goose|animal bird duck flock fowl gaggle gander
🐸 frog|animal face
🐊 crocodile|animal zoo
🐢 turtle|animal terrapin tortoise
🦎 lizard|animal reptile
🐍 snake|animal bearer ophiuchus serpent zodiac
🐲 dragon face|animal fairy fairytale tale
🐉 dragon|animal fairy fairytale knights tale
🦕 sauropod|brachiosaurus brontosaurus dinosaur diplodocus
🦖 t-rex|dinosaur tyrannosaurus
🐳 spouting whale|animal beach face ocean
🐋 whale|animal beach ocean
🐬 dolphin|animal beach flipper ocean
🦭 seal|animal lion ocean sea
🐟 fish|animal dinner fishes fishing pisces zodiac
🐠 tropical fish|animal fishes
🐡 blowfish|animal fish
🦈 shark|animal fish
🐙 octopus|animal creature ocean
🐚 spiral shell|animal beach conch sea
🪸 coral|change climate ocean reef sea
🪼 jellyfish|animal aquarium burn invertebrate jelly life marine
🐌 snail|animal escargot garden nature slug
🦋 butterfly|insect pretty
🐛 bug|animal garden insect
🐜 ant|animal garden insect
🐝 honeybee|animal bee bumblebee honey insect nature spring
🪲 beetle|animal bug insect
🐞 lady beetle|animal garden insect ladybird ladybug nature
🦗 cricket|animal bug grasshopper insect orthoptera
🪳 cockroach|animal insect pest roach
🕷️ spider|animal insect
🕸️ spider web
🦂 scorpion|scorpio scorpius zodiac
🦟 mosquito|bite disease fever insect malaria pest virus
🪰 fly|animal disease insect maggot pest rotting
🪱 worm|animal annelid earthworm parasite
🦠 microbe|amoeba bacteria science virus
💐 bouquet|anniversary birthday date flower love plant romance
🌸 cherry blossom|flower plant spring springtime
💮 white flower
🪷 lotus|beauty buddhism calm flower hinduism peace purity
🏵️ rosette|plant
🌹 rose|beauty elegant flower love plant red valentine
🥀 wilted flower|dying
🌺 hibiscus|flower plant
🌻 sunflower|flower outdoors plant sun
🌼 blossom|buttercup dandelion flower plant
🌷 tulip|blossom flower growth plant
🪻 hyacinth|bloom bluebonnet flower indigo lavender lilac lupine
🌱 seedling|plant sapling sprout young
🪴 potted plant|decor grow house nurturing pot
🌲 evergreen tree|christmas forest pine
🌳 deciduous tree|forest green habitat shedding
🌴 palm tree|beach plant tropical
🌵 cactus|desert drought nature plant
🌾 sheaf of rice|ear grain grains plant
🌿 herb|leaf plant
☘️ shamrock|irish plant
🍀 four leaf clover|4 irish lucky plant
🍁 maple leaf|falling
🍂 fallen leaf|autumn fall falling
🍃 leaf fluttering in wind|blow flutter
🪹 empty nest|branch home nesting
🪺 nest with eggs|bird branch egg nesting
🍄 mushroom|fungus toadstool`,
  },
  {
    id: "food",
    name: "Food and drink",
    list: `🍇 grapes|dionysus fruit grape
🍈 melon|cantaloupe fruit
🍉 watermelon|fruit
🍊 tangerine|c citrus fruit nectarine orange vitamin
🍋 lemon|citrus fruit sour
🍌 banana|fruit potassium
🍍 pineapple|colada fruit pina tropical
🥭 mango|food fruit tropical
🍎 red apple|diet food fruit health ripe
🍏 green apple|fruit
🍐 pear|fruit
🍑 peach|fruit
🍒 cherries|berries cherry fruit red
🍓 strawberry|berry fruit
🫐 blueberries|berries berry bilberry blue blueberry food fruit
🥝 kiwi fruit|food
🍅 tomato|food fruit vegetable
🫒 olive|food
🥥 coconut|colada palm piña
🥑 avocado|food fruit
🍆 eggplant|aubergine vegetable
🥔 potato|food vegetable
🥕 carrot|food vegetable
🌽 ear of corn|crops farm maize maze
🌶️ hot pepper
🫑 bell pepper|capsicum food vegetable
🥒 cucumber|food pickle vegetable
🥬 leafy green|bok burgers cabbage choy kale lettuce salad
🥦 broccoli|cabbage wild
🧄 garlic|flavoring
🧅 onion|flavoring
🥜 peanuts|food nut peanut vegetable
🫘 beans|food kidney legume small
🌰 chestnut|almond plant
🫚 ginger root|beer health herb natural spice
🫛 pea pod|beans beanstalk edamame legume soybean vegetable veggie
🍞 bread|carbs food grain loaf restaurant toast wheat
🥐 croissant|bread breakfast crescent food french roll
🥖 baguette bread|food french
🫓 flatbread|arepa bread food gordita lavash naan pita
🥨 pretzel|convoluted twisted
🥯 bagel|bakery bread breakfast schmear
🥞 pancakes|breakfast crêpe food hotcake pancake
🧇 waffle|breakfast indecisive iron
🧀 cheese wedge
🍖 meat on bone
🍗 poultry leg|bone chicken drumstick hungry turkey
🥩 cut of meat|chop lambchop porkchop red steak
🥓 bacon|breakfast food meat
🍔 hamburger|burger eat fast food hungry
🍟 french fries|fast food
🍕 pizza|cheese food hungry pepperoni slice
🌭 hot dog|frankfurter hotdog sausage
🥪 sandwich|bread
🌮 taco|mexican
🌯 burrito|mexican wrap
🫔 tamale|food mexican pamonha wrapped
🥙 stuffed flatbread|falafel food gyro kebab
🧆 falafel|chickpea meatball
🥚 egg|breakfast food
🍳 cooking|breakfast easy egg fry frying over pan
🥘 shallow pan of food|casserole paella
🍲 pot of food|soup stew
🫕 fondue|cheese chocolate food melted pot ski
🥣 bowl with spoon|breakfast cereal congee oatmeal porridge
🥗 green salad|food
🍿 popcorn|corn movie pop
🧈 butter|dairy
🧂 salt|condiment flavor mad salty shaker taste upset
🥫 canned food|can
🍱 bento box|food
🍘 rice cracker|food
🍙 rice ball|food japanese
🍚 cooked rice|food
🍛 curry rice|food
🍜 steaming bowl|chopsticks food noodle pho ramen soup
🍝 spaghetti|food meatballs pasta restaurant
🍠 roasted sweet potato|food
🍢 oden|food kebab restaurant seafood skewer stick
🍣 sushi|food
🍤 fried shrimp|prawn tempura
🍥 fish cake with swirl|food pastry restaurant
🥮 moon cake|autumn festival yuèbǐng
🍡 dango|dessert japanese skewer stick sweet
🥟 dumpling|empanada gyōza jiaozi pierogi potsticker
🥠 fortune cookie|prophecy
🥡 takeout box|chopsticks delivery food oyster pail
🦀 crab|cancer zodiac
🦞 lobster|animal bisque claws seafood
🦐 shrimp|food shellfish small
🦑 squid|animal food mollusk
🦪 oyster|diving pearl
🍦 soft ice cream|dessert food icecream restaurant serve sweet
🍧 shaved ice|dessert restaurant sweet
🍨 ice cream|dessert food restaurant sweet
🍩 doughnut|breakfast dessert donut food sweet
🍪 cookie|chip chocolate dessert sweet
🎂 birthday cake|bday celebration dessert happy pastry sweet
🍰 shortcake|cake dessert pastry slice sweet
🧁 cupcake|bakery dessert sprinkles sugar sweet treat
🥧 pie|apple filling fruit meat pastry pumpkin slice
🍫 chocolate bar|candy dessert halloween sweet tooth
🍬 candy|cavities dessert halloween restaurant sweet tooth wrapper
🍭 lollipop|candy dessert food restaurant sweet
🍮 custard|dessert pudding sweet
🍯 honey pot|barrel bear food honeypot jar sweet
🍼 baby bottle|babies birth born drink infant milk newborn
🥛 glass of milk|drink
☕ hot beverage|cafe caffeine chai coffee drink morning steaming
🫖 teapot|brew drink food pot tea
🍵 teacup without handle|beverage cup drink oolong tea
🍶 sake|bar beverage bottle cup drink restaurant
🍾 bottle with popping cork|bar drink
🍷 wine glass|alcohol bar beverage booze club drink drinking
🍸 cocktail glass|alcohol bar booze club drink drinking drinks
🍹 tropical drink|alcohol bar booze club cocktail drinking drinks
🍺 beer mug|alcohol ale bar booze drink drinking drinks
🍻 clinking beer mugs|alcohol bar booze bottoms cheers clink drinking
🥂 clinking glasses|celebrate clink drink glass
🥃 tumbler glass|liquor scotch shot whiskey whisky
🫗 pouring liquid|accident drink empty glass oops pour spill
🥤 cup with straw|drink juice malt soda soft water
🧋 bubble tea|boba food milk pearl
🧃 beverage box|juice straw sweet
🧉 mate|drink
🧊 ice|cold cube iceberg
🥢 chopsticks|hashi jeotgarak kuaizi
🍽️ fork and knife with plate|cooking dinner eat
🍴 fork and knife|breakfast breaky cooking cutlery delicious dinner eat
🥄 spoon|eat tableware
🔪 kitchen knife|chef cooking hocho tool weapon
🫙 jar|condiment container empty nothing sauce store
🏺 amphora|aquarius cooking drink jug tool weapon zodiac`,
  },
  {
    id: "travel",
    name: "Travel and places",
    list: `🌍 globe showing europe-africa|earth world
🌎 globe showing americas|earth world
🌏 globe showing asia-australia|earth world
🌐 globe with meridians|earth internet web world worldwide
🗺️ world map
🗾 map of japan
🧭 compass|direction magnetic navigation orienteering
🏔️ snow-capped mountain|cold
⛰️ mountain
🌋 volcano|eruption mountain nature
🗻 mount fuji|mountain nature
🏕️ camping
🏖️ beach with umbrella
🏜️ desert
🏝️ desert island
🏞️ national park
🏟️ stadium
🏛️ classical building
🏗️ building construction|crane
🧱 brick|bricks clay mortar wall
🪨 rock|boulder heavy solid stone tough
🪵 wood|log lumber timber
🛖 hut|home house roundhouse shelter yurt
🏘️ houses|house
🏚️ derelict house|home
🏠 house|building country heart home ranch settle simple
🏡 house with garden|building country heart home ranch settle simple
🏢 office building|city cubical job
🏣 japanese post office|building
🏤 post office|building european
🏥 hospital|building doctor medicine
🏦 bank|building
🏨 hotel|building
🏩 love hotel|building
🏪 convenience store|24 building hours
🏫 school|building
🏬 department store|building
🏭 factory|building
🏯 japanese castle|building
🏰 castle|building european
💒 wedding|chapel hitched nuptials romance
🗼 tokyo tower
🗽 statue of liberty|new ny nyc york
⛪ church|bless chapel christian cross religion
🕌 mosque|islam masjid muslim religion
🛕 hindu temple
🕍 synagogue|jew jewish judaism religion temple
⛩️ shinto shrine|religion
🕋 kaaba|hajj islam muslim religion umrah
⛲ fountain
⛺ tent|camping
🌁 foggy|fog
🌃 night with stars|star
🏙️ cityscape|city
🌄 sunrise over mountains|morning sun
🌅 sunrise|morning nature sun
🌆 cityscape at dusk|building city evening landscape sun sunset
🌇 sunset|building dusk sun
🌉 bridge at night
♨️ hot springs|hotsprings steaming
🎠 carousel horse|entertainment
🛝 playground slide|amusement park play playing sliding theme
🎡 ferris wheel|amusement park theme
🎢 roller coaster|amusement park theme
💈 barber pole|cut fresh haircut shave
🎪 circus tent
🚂 locomotive|caboose engine railway steam train trains travel
🚃 railway car|electric train tram travel trolleybus
🚄 high-speed train|railway shinkansen
🚅 bullet train|high-speed nose railway shinkansen speed travel
🚆 train|arrived choo railway
🚇 metro|subway travel
🚈 light rail|arrived monorail railway
🚉 station|railway train
🚊 tram|trolleybus
🚝 monorail|vehicle
🚞 mountain railway|car trip
🚋 tram car|bus trolley trolleybus
🚌 bus|school vehicle
🚍 oncoming bus|cars
🚎 trolleybus|bus tram trolley
🚐 minibus|bus drive van vehicle
🚑 ambulance|emergency vehicle
🚒 fire engine|truck
🚓 police car|5–0 cops patrol
🚔 oncoming police car
🚕 taxi|cab cabbie car drive vehicle yellow
🚖 oncoming taxi|cab cabbie cars drove hail yellow
🚗 automobile|car driving vehicle
🚘 oncoming automobile|car cars drove vehicle
🚙 sport utility vehicle|car drive recreational sportutility
🛻 pickup truck|automobile car flatbed pick-up transportation
🚚 delivery truck|car drive vehicle
🚛 articulated lorry|car drive move semi truck vehicle
🚜 tractor|vehicle
🏎️ racing car|zoom
🏍️ motorcycle|racing
🛵 motor scooter
🦽 manual wheelchair|accessibility
🦼 motorized wheelchair|accessibility
🛺 auto rickshaw|tuk
🚲 bicycle|bike class cycle cycling cyclist gang ride
🛴 kick scooter
🛹 skateboard|board skate skater wheels
🛼 roller skate|blades skates sport
🚏 bus stop|busstop
🛣️ motorway|highway road
🛤️ railway track|train
🛢️ oil drum
⛽ fuel pump|diesel fuelpump gas gasoline station
🛞 wheel|car circle tire turn vehicle
🚨 police car light|alarm alert beacon emergency revolving siren
🚥 horizontal traffic light|intersection signal stop stoplight
🚦 vertical traffic light|drove intersection signal stop stoplight
🛑 stop sign|octagonal
🚧 construction|barrier
⚓ anchor|ship tool
🛟 ring buoy|float life lifesaver preserver rescue safety save
⛵ sailboat|boat resort sailing sea yacht
🛶 canoe|boat
🚤 speedboat|billionaire boat lake luxury millionaire summer travel
🛳️ passenger ship
⛴️ ferry|boat passenger
🛥️ motor boat|motorboat
🚢 ship|boat passenger travel
✈️ airplane|aeroplane fly flying jet plane travel
🛩️ small airplane|aeroplane plane
🛫 airplane departure|aeroplane check-in departures plane
🛬 airplane arrival|aeroplane arrivals arriving landing plane
🪂 parachute|hang-glide parasail skydive
💺 seat|chair
🚁 helicopter|copter roflcopter travel vehicle
🚟 suspension railway
🚠 mountain cableway|cable gondola lift ski
🚡 aerial tramway|cable car gondola ropeway
🛰️ satellite|space
🚀 rocket|launch rockets space travel
🛸 flying saucer|aliens extra terrestrial ufo
🛎️ bellhop bell|hotel
🧳 luggage|bag packing roller suitcase travel
⌛ hourglass done|sand time timer
⏳ hourglass not done|flowing hours sand timer waiting yolo
⌚ watch|clock time
⏰ alarm clock|hours hrs late time waiting
⏱️ stopwatch|clock time
⏲️ timer clock
🕰️ mantelpiece clock|time
🕛 twelve o’clock|12 12:00 time
🕧 twelve-thirty|12 12:30 30 clock time
🕐 one o’clock|1 1:00 time
🕜 one-thirty|1 1:30 30 clock time
🕑 two o’clock|2 2:00 time
🕝 two-thirty|2 2:30 30 clock time
🕒 three o’clock|3 3:00 time
🕞 three-thirty|3 3:30 30 clock time
🕓 four o’clock|4 4:00 time
🕟 four-thirty|30 4 4:30 clock time
🕔 five o’clock|5 5:00 time
🕠 five-thirty|30 5 5:30 clock time
🕕 six o’clock|6 6:00 time
🕡 six-thirty|30 6 6:30 clock
🕖 seven o’clock|0 7 7:00
🕢 seven-thirty|30 7 7:30 clock
🕗 eight o’clock|8 8:00 time
🕣 eight-thirty|30 8 8:30 clock time
🕘 nine o’clock|9 9:00 time
🕤 nine-thirty|30 9 9:30 clock time
🕙 ten o’clock|0 10 10:00
🕥 ten-thirty|10 10:30 30 clock time
🕚 eleven o’clock|11 11:00 time
🕦 eleven-thirty|11 11:30 30 clock time
🌑 new moon|dark space
🌒 waxing crescent moon|dreams space
🌓 first quarter moon|space
🌔 waxing gibbous moon|space
🌕 full moon|space
🌖 waning gibbous moon|space
🌗 last quarter moon|space
🌘 waning crescent moon|space
🌙 crescent moon|ramadan space
🌚 new moon face|space
🌛 first quarter moon face|space
🌜 last quarter moon face|dreams
🌡️ thermometer|weather
☀️ sun|bright rays space sunny weather
🌝 full moon face|bright
🌞 sun with face|beach bright day heat shine sunny sunshine
🪐 ringed planet|saturn saturnine
⭐ star|astronomy medium stars white
🌟 glowing star|glittery glow night shining sparkle win
🌠 shooting star|falling night space
🌌 milky way|space
☁️ cloud|weather
⛅ sun behind cloud|cloudy weather
⛈️ cloud with lightning and rain|thunder thunderstorm
🌤️ sun behind small cloud|weather
🌥️ sun behind large cloud|weather
🌦️ sun behind rain cloud|weather
🌧️ cloud with rain|weather
🌨️ cloud with snow|cold weather
🌩️ cloud with lightning|weather
🌪️ tornado|cloud weather whirlwind
🌫️ fog|cloud weather
🌬️ wind face|blow cloud
🌀 cyclone|dizzy hurricane twister typhoon weather
🌈 rainbow|gay genderqueer glbt glbtq lesbian lgbt lgbtq
🌂 closed umbrella|clothing rain
☂️ umbrella|clothing rain
☔ umbrella with rain drops|clothing drop weather
⛱️ umbrella on ground|rain sun
⚡ high voltage|danger electric electricity lightning nature thunder thunderbolt
❄️ snowflake|cold snow weather
☃️ snowman|cold man snow
⛄ snowman without snow|cold man
☄️ comet|space
🔥 fire|af burn flame hot lit litaf tool
💧 droplet|cold comic drop nature sad sweat tear
🌊 water wave|nature ocean surf surfer surfing`,
  },
  {
    id: "activities",
    name: "Activities",
    list: `🎃 jack-o-lantern|celebration halloween pumpkin
🎄 christmas tree|celebration
🎆 fireworks|boom celebration entertainment yolo
🎇 sparkler|boom celebration fireworks sparkle
🧨 firecracker|dynamite explosive fire fireworks light pop popping
✨ sparkles|magic sparkle star
🎈 balloon|birthday celebrate celebration
🎉 party popper|awesome birthday celebrate celebration excited hooray tada
🎊 confetti ball|celebrate celebration party woohoo
🎋 tanabata tree|banner celebration japanese
🎍 pine decoration|bamboo celebration japanese plant
🎎 japanese dolls|celebration doll festival
🎏 carp streamer|celebration
🎐 wind chime|bell celebration
🎑 moon viewing ceremony|celebration
🧧 red envelope|gift good hóngbāo lai luck money see
🎀 ribbon|celebration
🎁 wrapped gift|birthday bow box celebration christmas present surprise
🎗️ reminder ribbon|celebration
🎟️ admission tickets|ticket
🎫 ticket|admission stub
🎖️ military medal|award celebration
🏆 trophy|champion champs prize slay sport victory win
🏅 sports medal|award gold winner
🥇 1st place medal|first gold
🥈 2nd place medal|second silver
🥉 3rd place medal|bronze third
⚽ soccer ball|football futbol sport
⚾ baseball|ball sport
🥎 softball|ball glove sports underarm
🏀 basketball|ball hoop sport
🏐 volleyball|ball game
🏈 american football|ball bowl sport super
🏉 rugby football|ball sport
🎾 tennis|ball racquet sport
🥏 flying disc|ultimate
🎳 bowling|ball game sport strike
🏏 cricket game|ball bat
🏑 field hockey|ball game stick
🏒 ice hockey|game puck stick
🥍 lacrosse|ball goal sports stick
🏓 ping pong|ball bat game paddle pingpong table tennis
🏸 badminton|birdie game racquet shuttlecock
🥊 boxing glove
🥋 martial arts uniform|judo karate taekwondo
🥅 goal net
⛳ flag in hole|golf sport
⛸️ ice skate|skating
🎣 fishing pole|entertainment fish sport
🤿 diving mask|scuba snorkeling
🎽 running shirt|athletics sash
🎿 skis|ski snow sport
🛷 sled|luge sledge sleigh snow toboggan
🥌 curling stone|game rock
🎯 bullseye|bull dart direct entertainment game hit target
🪀 yo-yo|fluctuate toy
🪁 kite|fly soar
🔫 water pistol|gun handgun revolver tool weapon
🎱 pool 8 ball|8ball billiard eight game
🔮 crystal ball|fairy fairytale fantasy fortune future magic tale
🪄 magic wand|magician witch wizard
🎮 video game|controller entertainment
🕹️ joystick|game video videogame
🎰 slot machine|casino gamble gambling game slots
🎲 game die|dice entertainment
🧩 puzzle piece|clue interlocking jigsaw
🧸 teddy bear|plaything plush stuffed toy
🪅 piñata|candy celebrate celebration cinco de festive mayo
🪩 mirror ball|dance disco glitter party
🪆 nesting dolls|babooshka baboushka babushka doll matryoshka russia
♠️ spade suit|card game
♥️ heart suit|card emotion game hearts
♦️ diamond suit|card game
♣️ club suit|card clubs game
♟️ chess pawn|dupe expendable
🃏 joker|card game wildcard
🀄 mahjong red dragon|game
🎴 flower playing cards|card game japanese
🎭 performing arts|actor actress art entertainment mask theater theatre
🖼️ framed picture|art frame museum painting
🎨 artist palette|art artsy arty colorful creative entertainment museum
🧵 thread|needle sewing spool string
🪡 sewing needle|embroidery sew stitches sutures tailoring thread
🧶 yarn|ball crochet knit
🪢 knot|cord rope tangled tie twine twist`,
  },
  {
    id: "objects",
    name: "Objects",
    list: `👓 glasses|clothing eye eyeglasses eyewear
🕶️ sunglasses|dark eye eyewear glasses
🥽 goggles|dive eye protection scuba swimming welding
🥼 lab coat|clothes doctor dr experiment jacket scientist white
🦺 safety vest|emergency
👔 necktie|clothing employed serious shirt tie
👕 t-shirt|blue casual clothes clothing collar dressed shopping
👖 jeans|blue casual clothes clothing denim dressed pants
🧣 scarf|bundle cold neck up
🧤 gloves|hand
🧥 coat|brr bundle cold jacket up
🧦 socks|stocking
👗 dress|clothes clothing dressed fancy shopping
👘 kimono|clothing comfortable
🥻 sari|clothing dress
🩱 one-piece swimsuit|bathing suit
🩲 briefs|bathing one-piece suit swimsuit underwear
🩳 shorts|bathing pants suit swimsuit underwear
👙 bikini|bathing beach clothing pool suit swim
👚 woman’s clothes|blouse clothing collar dress dressed lady shirt
🪭 folding hand fan|clack clap cool cooling dance flirt flutter
👛 purse|clothes clothing coin dress fancy handbag shopping
👜 handbag|bag clothes clothing dress lady purse shopping
👝 clutch bag|clothes clothing dress handbag pouch purse
🛍️ shopping bags|bag hotel
🎒 backpack|backpacking bag bookbag education rucksack satchel school
🩴 thong sandal|beach flip flop sandals shoe thongs zōri
👞 man’s shoe|brown clothes clothing feet foot kick shoes
👟 running shoe|athletic clothes clothing fast kick shoes shopping
🥾 hiking boot|backpacking brown camping outdoors shoe
🥿 flat shoe|ballet comfy flats slip-on slipper
👠 high-heeled shoe|clothes clothing dress fashion heel heels shoes
👡 woman’s sandal|clothing shoe
🩰 ballet shoes|dance
👢 woman’s boot|clothes clothing dress shoe shoes shopping
🪮 hair pick|afro comb groom
👑 crown|clothing family king medieval queen royal royalty
👒 woman’s hat|clothes clothing garden hats party
🎩 top hat|clothes clothing fancy formal magic tophat
🎓 graduation cap|celebration clothing education hat scholar
🧢 billed cap|baseball bent dad hat
🪖 military helmet|army soldier war warrior
⛑️ rescue worker’s helmet|aid cross face hat
📿 prayer beads|clothing necklace religion
💄 lipstick|cosmetics date makeup
💍 ring|diamond engaged engagement married romance shiny sparkling
💎 gem stone|diamond engagement jewel money romance wedding
🔇 muted speaker|mute quiet silent sound
🔈 speaker low volume|soft sound
🔉 speaker medium volume|sound
🔊 speaker high volume|loud music sound
📢 loudspeaker|address communication loud public sound
📣 megaphone|cheering sound
📯 postal horn|post
🔔 bell|break church sound
🔕 bell with slash|forbidden mute no not prohibited quiet silent
🎼 musical score|music note
🎵 musical note|music sound
🎶 musical notes|music note sound
🎙️ studio microphone|mic music
🎚️ level slider|music
🎛️ control knobs|music
🎤 microphone|karaoke mic music sing sound
🎧 headphone|earbud sound
📻 radio|entertainment tbt video
🎷 saxophone|instrument music sax
🪗 accordion|box concertina instrument music squeeze squeezebox
🎸 guitar|instrument music strat
🎹 musical keyboard|instrument music piano
🎺 trumpet|instrument music
🎻 violin|instrument music
🪕 banjo|music stringed
🥁 drum|drumsticks music
🪘 long drum|beat conga instrument rhythm
🪇 maracas|cha dance instrument music party percussion rattle
🪈 flute|band fife flautist instrument marching music orchestra
📱 mobile phone|cell communication telephone
📲 mobile phone with arrow|build call cell communication receive telephone
☎️ telephone|phone
📞 telephone receiver|communication phone voip
📟 pager|communication
📠 fax machine|communication
🔋 battery
🪫 low battery|drained electronic energy power
🔌 electric plug|electricity
💻 laptop|computer office pc personal
🖥️ desktop computer|monitor
🖨️ printer|computer
⌨️ keyboard|computer
🖱️ computer mouse
🖲️ trackball|computer
💽 computer disk|minidisk optical
💾 floppy disk|computer
💿 optical disk|blu-ray cd computer dvd
📀 dvd|blu-ray cd computer disk optical
🧮 abacus|calculation calculator
🎥 movie camera|bollywood cinema film hollywood record
🎞️ film frames|cinema movie
📽️ film projector|cinema movie video
🎬 clapper board|action movie
📺 television|tv video
📷 camera|photo selfie snap tbt trip video
📸 camera with flash|video
📹 video camera|camcorder tbt
📼 videocassette|old school tape vcr vhs video
🔍 magnifying glass tilted left|lab left-pointing science search tool
🔎 magnifying glass tilted right|contact lab right-pointing science search tool
🕯️ candle|light
💡 light bulb|comic electric idea
🔦 flashlight|electric light tool torch
🏮 red paper lantern|bar light restaurant
🪔 diya lamp|light oil
📔 notebook with decorative cover|book decorated education school writing
📕 closed book|education
📖 open book|education fantasy knowledge library novels reading
📗 green book|education fantasy library reading
📘 blue book|education fantasy library reading
📙 orange book|education fantasy library reading
📚 books|book education fantasy knowledge library novels reading
📓 notebook
📒 ledger|notebook
📃 page with curl|document paper
📜 scroll|paper
📄 page facing up|document paper
📰 newspaper|communication news paper
🗞️ rolled-up newspaper|news paper
📑 bookmark tabs|mark marker
🔖 bookmark|mark
🏷️ label|tag
💰 money bag|bank bet billion cash cost dollar gold
🪙 coin|dollar euro gold metal money rich silver
💴 yen banknote|bank bill currency money note
💵 dollar banknote|bank bill currency money note
💶 euro banknote|100 bank bill currency money note rich
💷 pound banknote|bank bill billion cash currency money note
💸 money with wings|bank banknote bill billion cash dollar fly
💳 credit card|bank cash charge money pay
🧾 receipt|accounting bookkeeping evidence invoice proof
💹 chart increasing with yen|bank currency graph growth market money rise
✉️ envelope|e-mail email letter
📧 e-mail|email letter
📨 incoming envelope|delivering e-mail email letter mail receive sent
📩 envelope with arrow|communication down e-mail email letter mail outgoing
📤 outbox tray|box email letter mail sent
📥 inbox tray|box email letter mail receive zero
📦 package|box communication delivery parcel shipping
📫 closed mailbox with raised flag|communication mail postbox
📪 closed mailbox with lowered flag|mail postbox
📬 open mailbox with raised flag|mail postbox
📭 open mailbox with lowered flag|mail postbox
📮 postbox|mail mailbox
🗳️ ballot box with ballot
✏️ pencil
✒️ black nib|pen
🖋️ fountain pen
🖊️ pen|ballpoint
🖌️ paintbrush|painting
🖍️ crayon
📝 memo|communication media notes pencil
💼 briefcase|office
📁 file folder
📂 open file folder
🗂️ card index dividers
📅 calendar|date
📆 tear-off calendar
🗒️ spiral notepad|note pad
🗓️ spiral calendar|pad
📇 card index|old rolodex school
📈 chart increasing|data graph growth right trend up upward
📉 chart decreasing|data down downward graph negative trend
📊 bar chart|data graph
📋 clipboard|do list notes
📌 pushpin|collage pin
📍 round pushpin|location map pin
📎 paperclip
🖇️ linked paperclips|link paperclip
📏 straight ruler|angle edge math straightedge
📐 triangular ruler|angle math rule set slide triangle
✂️ scissors|cut cutting paper tool
🗃️ card file box
🗄️ file cabinet|filing paper
🗑️ wastebasket|can garbage trash waste
🔒 locked|closed lock private
🔓 unlocked|cracked lock open unlock
🔏 locked with pen|ink lock nib privacy
🔐 locked with key|bike closed lock secure
🔑 key|keys lock major password unlock
🗝️ old key|clue lock
🔨 hammer|home improvement repairs tool
🪓 axe|ax chop hatchet split wood
⛏️ pick|hammer mining tool
⚒️ hammer and pick|tool
🛠️ hammer and wrench|spanner tool
🗡️ dagger|knife weapon
⚔️ crossed swords|weapon
💣 bomb|boom comic dangerous explosion hot
🪃 boomerang|rebound repercussion weapon
🏹 bow and arrow|archer archery sagittarius tool weapon zodiac
🛡️ shield|weapon
🪚 carpentry saw|carpenter cut lumber tool trim
🔧 wrench|home improvement spanner tool
🪛 screwdriver|flathead handy screw tool
🔩 nut and bolt|home improvement tool
⚙️ gear|cog cogwheel tool
🗜️ clamp|compress tool vice
⚖️ balance scale|justice libra scales tool weight zodiac
🦯 white cane|accessibility blind probing
🔗 link|links
⛓️ chains|chain
🪝 hook|catch crook curve ensnare point selling
🧰 toolbox|box chest mechanic red tool
🧲 magnet|attraction horseshoe magnetic negative positive shape u
🪜 ladder|climb rung step
⚗️ alembic|chemistry tool
🧪 test tube|chemist chemistry experiment lab science
🧫 petri dish|bacteria biologist biology culture lab
🧬 dna|biologist evolution gene genetics life
🔬 microscope|experiment lab science tool
🔭 telescope|contact extraterrestrial science tool
📡 satellite antenna|aliens contact dish science
💉 syringe|doctor flu medicine needle shot sick tool
🩸 drop of blood|bleed donation injury medicine menstruation
💊 pill|doctor drugs medicated medicine pills sick vitamin
🩹 adhesive bandage
🩼 crutch|aid cane disability help hurt injured mobility
🩺 stethoscope|doctor heart medicine
🩻 x-ray|bones doctor medical skeleton skull xray
🚪 door|back closet front
🛗 elevator|accessibility hoist lift
🪞 mirror|makeup reflection reflector speculum
🪟 window|air frame fresh opening transparent view
🛏️ bed|hotel sleep
🛋️ couch and lamp|hotel
🪑 chair|seat sit
🚽 toilet|bathroom
🪠 plunger|cup force plumber poop suction toilet
🚿 shower|water
🛁 bathtub|bath
🪤 mouse trap|bait cheese lure mousetrap snare
🪒 razor|sharp shave
🧴 lotion bottle|moisturizer shampoo sunscreen
🧷 safety pin|diaper punk rock
🧹 broom|cleaning sweeping witch
🧺 basket|farming laundry picnic
🧻 roll of paper|toilet towels
🪣 bucket|cask pail vat
🧼 soap|bar bathing clean cleaning lather soapdish
🫧 bubbles|bubble burp clean floating pearl soap underwater
🪥 toothbrush|bathroom brush clean dental hygiene teeth toiletry
🧽 sponge|absorbing cleaning porous soak
🧯 fire extinguisher|extinguish quench
🛒 shopping cart|trolley
🚬 cigarette|smoking
⚰️ coffin|dead death vampire
🪦 headstone|cemetery dead grave graveyard memorial rip tomb
⚱️ funeral urn|ashes death
🧿 nazar amulet|bead blue charm evil-eye talisman
🪬 hamsa|amulet fatima fortune guide hand mary miriam
🗿 moai|face moyai statue stoneface travel
🪧 placard|card demonstration notice picket plaque protest sign
🪪 identification card|credentials document id license security`,
  },
  {
    id: "symbols",
    name: "Symbols",
    list: `🏧 atm sign|automated bank cash money teller
🚮 litter in bin sign|litterbin
🚰 potable water|drinking
♿ wheelchair symbol|access handicap
🚹 men’s room|bathroom lavatory man restroom toilet wc
🚺 women’s room|bathroom lavatory restroom toilet wc woman
🚻 restroom|bathroom lavatory toilet wc
🚼 baby symbol|changing
🚾 water closet|bathroom lavatory restroom toilet wc
🛂 passport control
🛃 customs|packing
🛄 baggage claim|arrived bags case checked journey packing plane
🛅 left luggage|baggage case locker
⚠️ warning|caution
🚸 children crossing|child pedestrian traffic
⛔ no entry|do fail forbidden not pass prohibited traffic
🚫 prohibited|entry forbidden no not smoke
🚳 no bicycles|bicycle bike forbidden not prohibited
🚭 no smoking|forbidden not prohibited smoke
🚯 no littering|forbidden litter not prohibited
🚱 non-potable water|dry non-drinking prohibited
🚷 no pedestrians|forbidden not pedestrian prohibited
📵 no mobile phones|cell forbidden not phone prohibited telephone
🔞 no one under eighteen|18 age forbidden not prohibited restriction underage
☢️ radioactive|sign
☣️ biohazard|sign
⬆️ up arrow|cardinal direction north
↗️ up-right arrow|direction intercardinal northeast
➡️ right arrow|cardinal direction east
↘️ down-right arrow|direction intercardinal southeast
⬇️ down arrow|cardinal direction south
↙️ down-left arrow|direction intercardinal southwest
⬅️ left arrow|cardinal direction west
↖️ up-left arrow|direction intercardinal northwest
↕️ up-down arrow
↔️ left-right arrow
↩️ right arrow curving left
↪️ left arrow curving right
⤴️ right arrow curving up
⤵️ right arrow curving down
🔃 clockwise vertical arrows|arrow refresh reload
🔄 counterclockwise arrows button|again anticlockwise arrow deja refresh rewindershins vu
🔙 back arrow
🔚 end arrow
🔛 on! arrow|mark
🔜 soon arrow|brb omw
🔝 top arrow|homie up
🛐 place of worship|pray religion
⚛️ atom symbol|atheist
🕉️ om|hindu religion
✡️ star of david|jew jewish judaism religion
☸️ wheel of dharma|buddhist religion
☯️ yin yang|difficult lives religion tao taoist total yinyang
✝️ latin cross|christ christian religion
☦️ orthodox cross|christian religion
☪️ star and crescent|islam muslim ramadan religion
☮️ peace symbol|healing peaceful
🕎 menorah|candelabrum candlestick hanukkah jewish judaism religion
🔯 dotted six-pointed star|fortune jewish judaism
🪯 khanda|deg fateh khalsa religion sikh sikhism tegh
♈ aries|horoscope ram zodiac
♉ taurus|bull horoscope ox zodiac
♊ gemini|horoscope twins zodiac
♋ cancer|crab horoscope zodiac
♌ leo|horoscope lion zodiac
♍ virgo|horoscope zodiac
♎ libra|balance horoscope justice scales zodiac
♏ scorpio|horoscope scorpion scorpius zodiac
♐ sagittarius|archer horoscope zodiac
♑ capricorn|goat horoscope zodiac
♒ aquarius|bearer horoscope water zodiac
♓ pisces|fish horoscope zodiac
⛎ ophiuchus|bearer serpent snake zodiac
🔀 shuffle tracks button|arrow crossed
🔁 repeat button|arrow clockwise
🔂 repeat single button|arrow clockwise once
▶️ play button|arrow right triangle
⏩ fast-forward button|arrow double
⏭️ next track button|arrow scene triangle
⏯️ play or pause button|arrow right triangle
◀️ reverse button|arrow left triangle
⏪ fast reverse button|arrow double rewind
⏮️ last track button|arrow previous scene triangle
🔼 upwards button|arrow red up
⏫ fast up button|arrow double
🔽 downwards button|arrow down red
⏬ fast down button|arrow double
⏸️ pause button|bar double vertical
⏹️ stop button|square
⏺️ record button|circle
⏏️ eject button
🎦 cinema|camera film movie
🔅 dim button|brightness low
🔆 bright button|brightness light
📶 antenna bars|bar cell communication mobile phone signal telephone
🛜 wireless|broadband computer connectivity hotspot internet network router
📳 vibration mode|cell communication mobile phone telephone
📴 mobile phone off|cell telephone
♀️ female sign|woman
♂️ male sign|man
⚧️ transgender symbol
✖️ multiply|cancel multiplication sign x
➕ plus
➖ minus|heavy math sign
➗ divide|division heavy math sign
🟰 heavy equals sign|answer equal equality math
♾️ infinity|forever unbounded universal
‼️ double exclamation mark|bangbang punctuation
⁉️ exclamation question mark|interrobang punctuation
❓ red question mark|punctuation
❔ white question mark|outlined punctuation
❕ white exclamation mark|bang outlined punctuation
❗ red exclamation mark|bang punctuation
〰️ wavy dash|punctuation
💱 currency exchange|bank money
💲 heavy dollar sign|billion cash charge currency million money pay
⚕️ medical symbol|aesculapius medicine staff
♻️ recycling symbol|recycle
⚜️ fleur-de-lis|knights
🔱 trident emblem|anchor poseidon ship tool
📛 name badge
🔰 japanese symbol for beginner|chevron green leaf tool yellow
⭕ hollow red circle|heavy large o
✅ check mark button|checked checkmark complete completed done fixed tick
☑️ check box with check|ballot checked done off tick
✔️ check mark|checked checkmark done heavy tick
❌ cross mark|cancel multiplication multiply x
❎ cross mark button|multiplication multiply square x
➰ curly loop|curl
➿ double curly loop|curl
〽️ part alternation mark
✳️ eight-spoked asterisk
✴️ eight-pointed star
❇️ sparkle
©️ copyright|c
®️ registered|r
™️ trade mark|tm trademark
#️⃣ keycap: #
*️⃣ keycap: *
0️⃣ keycap: 0|zero
1️⃣ keycap: 1|one
2️⃣ keycap: 2|two
3️⃣ keycap: 3|three
4️⃣ keycap: 4|four
5️⃣ keycap: 5|five
6️⃣ keycap: 6|six
7️⃣ keycap: 7|seven
8️⃣ keycap: 8|eight
9️⃣ keycap: 9|nine
🔟 keycap: 10
🔠 input latin uppercase|abcd letters
🔡 input latin lowercase|abcd letters
🔢 input numbers|1234
🔣 input symbols
🔤 input latin letters|abc alphabet
🅰️ a button (blood type)
🆎 ab button (blood type)
🅱️ b button (blood type)
🆑 cl button
🆒 cool button
🆓 free button
ℹ️ information|i
🆔 id button|identity
Ⓜ️ circled m|circle
🆕 new button
🆖 ng button
🅾️ o button (blood type)
🆗 ok button|okay
🅿️ p button|parking
🆘 sos button|help
🆙 up! button|mark
🆚 vs button|versus
🈁 japanese “here” button|katakana
🈂️ japanese “service charge” button|katakana
🈷️ japanese “monthly amount” button|ideograph
🈶 japanese “not free of charge” button|ideograph
🈯 japanese “reserved” button|ideograph
🉐 japanese “bargain” button|ideograph
🈹 japanese “discount” button|ideograph
🈚 japanese “free of charge” button|ideograph
🈲 japanese “prohibited” button|ideograph
🉑 japanese “acceptable” button|ideograph
🈸 japanese “application” button|ideograph
🈴 japanese “passing grade” button|ideograph
🈳 japanese “vacancy” button|ideograph
㊗️ japanese “congratulations” button|ideograph
㊙️ japanese “secret” button|ideograph
🈺 japanese “open for business” button|ideograph
🈵 japanese “no vacancy” button|ideograph
🔴 red circle|geometric
🟠 orange circle
🟡 yellow circle
🟢 green circle
🔵 blue circle|geometric
🟣 purple circle
🟤 brown circle
⚫ black circle|geometric
⚪ white circle|geometric
🟥 red square|card penalty
🟧 orange square
🟨 yellow square|card penalty
🟩 green square
🟦 blue square
🟪 purple square
🟫 brown square
⬛ black large square|geometric
⬜ white large square|geometric
◼️ black medium square|geometric
◻️ white medium square|geometric
◾ black medium-small square|geometric
◽ white medium-small square|geometric
▪️ black small square|geometric
▫️ white small square|geometric
🔶 large orange diamond|geometric
🔷 large blue diamond|geometric
🔸 small orange diamond|geometric
🔹 small blue diamond|geometric
🔺 red triangle pointed up|geometric
🔻 red triangle pointed down|geometric
💠 diamond with a dot|comic geometric
🔘 radio button|geometric
🔳 white square button|geometric outlined
🔲 black square button|geometric`,
  },
  {
    id: "flags",
    name: "Flags",
    list: `🏁 chequered flag|checkered finish flags game race racing sport
🚩 triangular flag|construction golf post
🎌 crossed flags|celebration cross japanese
🏴 black flag|waving
🏳️ white flag|waving
🏳️‍🌈 rainbow flag|bisexual gay genderqueer glbt glbtq lesbian lgbt
🏳️‍⚧️ transgender flag|blue light pink white
🏴‍☠️ pirate flag|jolly plunder roger treasure
🇦🇨 Ascension Island
🇦🇩 Andorra
🇦🇪 United Arab Emirates
🇦🇫 Afghanistan
🇦🇬 Antigua & Barbuda
🇦🇮 Anguilla
🇦🇱 Albania
🇦🇲 Armenia
🇦🇴 Angola
🇦🇶 Antarctica
🇦🇷 Argentina
🇦🇸 American Samoa
🇦🇹 Austria
🇦🇺 Australia
🇦🇼 Aruba
🇦🇽 Åland Islands
🇦🇿 Azerbaijan
🇧🇦 Bosnia & Herzegovina
🇧🇧 Barbados
🇧🇩 Bangladesh
🇧🇪 Belgium
🇧🇫 Burkina Faso
🇧🇬 Bulgaria
🇧🇭 Bahrain
🇧🇮 Burundi
🇧🇯 Benin
🇧🇱 St. Barthélemy
🇧🇲 Bermuda
🇧🇳 Brunei
🇧🇴 Bolivia
🇧🇶 Caribbean Netherlands
🇧🇷 Brazil
🇧🇸 Bahamas
🇧🇹 Bhutan
🇧🇻 Bouvet Island
🇧🇼 Botswana
🇧🇾 Belarus
🇧🇿 Belize
🇨🇦 Canada
🇨🇨 Cocos (Keeling) Islands
🇨🇩 Congo - Kinshasa
🇨🇫 Central African Republic
🇨🇬 Congo - Brazzaville
🇨🇭 Switzerland
🇨🇮 Côte d’Ivoire
🇨🇰 Cook Islands
🇨🇱 Chile
🇨🇲 Cameroon
🇨🇳 China
🇨🇴 Colombia
🇨🇵 Clipperton Island
🇨🇷 Costa Rica
🇨🇺 Cuba
🇨🇻 Cape Verde
🇨🇼 Curaçao
🇨🇽 Christmas Island
🇨🇾 Cyprus
🇨🇿 Czechia
🇩🇪 Germany
🇩🇬 Diego Garcia
🇩🇯 Djibouti
🇩🇰 Denmark
🇩🇲 Dominica
🇩🇴 Dominican Republic
🇩🇿 Algeria
🇪🇦 Ceuta & Melilla
🇪🇨 Ecuador
🇪🇪 Estonia
🇪🇬 Egypt
🇪🇭 Western Sahara
🇪🇷 Eritrea
🇪🇸 Spain
🇪🇹 Ethiopia
🇪🇺 European Union
🇫🇮 Finland
🇫🇯 Fiji
🇫🇰 Falkland Islands
🇫🇲 Micronesia
🇫🇴 Faroe Islands
🇫🇷 France
🇬🇦 Gabon
🇬🇧 United Kingdom
🇬🇩 Grenada
🇬🇪 Georgia
🇬🇫 French Guiana
🇬🇬 Guernsey
🇬🇭 Ghana
🇬🇮 Gibraltar
🇬🇱 Greenland
🇬🇲 Gambia
🇬🇳 Guinea
🇬🇵 Guadeloupe
🇬🇶 Equatorial Guinea
🇬🇷 Greece
🇬🇸 South Georgia & South Sandwich Islands
🇬🇹 Guatemala
🇬🇺 Guam
🇬🇼 Guinea-Bissau
🇬🇾 Guyana
🇭🇰 Hong Kong SAR China
🇭🇲 Heard & McDonald Islands
🇭🇳 Honduras
🇭🇷 Croatia
🇭🇹 Haiti
🇭🇺 Hungary
🇮🇨 Canary Islands
🇮🇩 Indonesia
🇮🇪 Ireland
🇮🇱 Israel
🇮🇲 Isle of Man
🇮🇳 India
🇮🇴 British Indian Ocean Territory
🇮🇶 Iraq
🇮🇷 Iran
🇮🇸 Iceland
🇮🇹 Italy
🇯🇪 Jersey
🇯🇲 Jamaica
🇯🇴 Jordan
🇯🇵 Japan
🇰🇪 Kenya
🇰🇬 Kyrgyzstan
🇰🇭 Cambodia
🇰🇮 Kiribati
🇰🇲 Comoros
🇰🇳 St. Kitts & Nevis
🇰🇵 North Korea
🇰🇷 South Korea
🇰🇼 Kuwait
🇰🇾 Cayman Islands
🇰🇿 Kazakhstan
🇱🇦 Laos
🇱🇧 Lebanon
🇱🇨 St. Lucia
🇱🇮 Liechtenstein
🇱🇰 Sri Lanka
🇱🇷 Liberia
🇱🇸 Lesotho
🇱🇹 Lithuania
🇱🇺 Luxembourg
🇱🇻 Latvia
🇱🇾 Libya
🇲🇦 Morocco
🇲🇨 Monaco
🇲🇩 Moldova
🇲🇪 Montenegro
🇲🇫 St. Martin
🇲🇬 Madagascar
🇲🇭 Marshall Islands
🇲🇰 North Macedonia
🇲🇱 Mali
🇲🇲 Myanmar (Burma)
🇲🇳 Mongolia
🇲🇴 Macao SAR China
🇲🇵 Northern Mariana Islands
🇲🇶 Martinique
🇲🇷 Mauritania
🇲🇸 Montserrat
🇲🇹 Malta
🇲🇺 Mauritius
🇲🇻 Maldives
🇲🇼 Malawi
🇲🇽 Mexico
🇲🇾 Malaysia
🇲🇿 Mozambique
🇳🇦 Namibia
🇳🇨 New Caledonia
🇳🇪 Niger
🇳🇫 Norfolk Island
🇳🇬 Nigeria
🇳🇮 Nicaragua
🇳🇱 Netherlands
🇳🇴 Norway
🇳🇵 Nepal
🇳🇷 Nauru
🇳🇺 Niue
🇳🇿 New Zealand
🇴🇲 Oman
🇵🇦 Panama
🇵🇪 Peru
🇵🇫 French Polynesia
🇵🇬 Papua New Guinea
🇵🇭 Philippines
🇵🇰 Pakistan
🇵🇱 Poland
🇵🇲 St. Pierre & Miquelon
🇵🇳 Pitcairn Islands
🇵🇷 Puerto Rico
🇵🇸 Palestinian Territories
🇵🇹 Portugal
🇵🇼 Palau
🇵🇾 Paraguay
🇶🇦 Qatar
🇷🇪 Réunion
🇷🇴 Romania
🇷🇸 Serbia
🇷🇺 Russia
🇷🇼 Rwanda
🇸🇦 Saudi Arabia
🇸🇧 Solomon Islands
🇸🇨 Seychelles
🇸🇩 Sudan
🇸🇪 Sweden
🇸🇬 Singapore
🇸🇭 St. Helena
🇸🇮 Slovenia
🇸🇯 Svalbard & Jan Mayen
🇸🇰 Slovakia
🇸🇱 Sierra Leone
🇸🇲 San Marino
🇸🇳 Senegal
🇸🇴 Somalia
🇸🇷 Suriname
🇸🇸 South Sudan
🇸🇹 São Tomé & Príncipe
🇸🇻 El Salvador
🇸🇽 Sint Maarten
🇸🇾 Syria
🇸🇿 Eswatini
🇹🇦 Tristan da Cunha
🇹🇨 Turks & Caicos Islands
🇹🇩 Chad
🇹🇫 French Southern Territories
🇹🇬 Togo
🇹🇭 Thailand
🇹🇯 Tajikistan
🇹🇰 Tokelau
🇹🇱 Timor-Leste
🇹🇲 Turkmenistan
🇹🇳 Tunisia
🇹🇴 Tonga
🇹🇷 Turkey
🇹🇹 Trinidad & Tobago
🇹🇻 Tuvalu
🇹🇼 Taiwan
🇹🇿 Tanzania
🇺🇦 Ukraine
🇺🇬 Uganda
🇺🇲 U.S. Outlying Islands
🇺🇳 United Nations
🇺🇸 United States
🇺🇾 Uruguay
🇺🇿 Uzbekistan
🇻🇦 Vatican City
🇻🇨 St. Vincent & Grenadines
🇻🇪 Venezuela
🇻🇬 British Virgin Islands
🇻🇮 U.S. Virgin Islands
🇻🇳 Vietnam
🇻🇺 Vanuatu
🇼🇫 Wallis & Futuna
🇼🇸 Samoa
🇽🇰 Kosovo
🇾🇪 Yemen
🇾🇹 Mayotte
🇿🇦 South Africa
🇿🇲 Zambia
🇿🇼 Zimbabwe
🏴󠁧󠁢󠁥󠁮󠁧󠁿 England
🏴󠁧󠁢󠁳󠁣󠁴󠁿 Scotland
🏴󠁧󠁢󠁷󠁬󠁳󠁿 Wales`,
  },
];
