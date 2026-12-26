// The English version. The game is written in Bangla; `tr` looks up each line here.
// A line that is missing stays in Bangla, so add new ones when a stage gets new words.
const EN = {
  // Names
  '০': '0',
  'কচ্ছপ': 'Turtle', 'টিফ্ফি': 'Tiffy', 'আহি': 'Ahiii', 'লালু': 'Lalu', 'নীলা': 'Neela', 'হলদে খালা': 'Auntie Yellow', 'ডোরা': 'Dora', 'রানি মাছ': 'Queen Fish', 'তিমি দাদি': 'Granny Whale',
  'কাঁকড়া সর্দার': 'Captain Crab', 'দাঁতাল': 'Fang', 'অক্টোরাজ': 'King Octo', 'ছোট্ট অক্টো': 'Little Octo',

  // Screens and buttons
  'আহির খোঁজে': 'Finding Ahiii', 'আহির': 'Finding', 'খোঁজে': 'Ahiii', 'একটা কচ্ছপ, একটা তোয়ালে, আর একটা কথা রাখার গল্প': 'A turtle, a towel, and a promise to keep',
  'শুরু করো': 'Start', 'নতুন করে শুরু': 'New game', 'চালিয়ে যাও': 'Continue', 'বাদ দাও ›': 'Skip ›', 'পাথর': 'Stone', 'ছুট': 'Dash',
  'একটু জিরাই': 'Taking a break', 'চলো আবার': 'Back to it', 'ফুল স্ক্রিন': 'Full screen', 'শুরুর পাতা': 'Title screen', 'সাউন্ড চালু করো': 'Turn sound on', 'সাউন্ড বন্ধ করো': 'Turn sound off',
  'ভয়েস চালু করো': 'Turn voices on', 'ভয়েস বন্ধ করো': 'Turn voices off',
  'নড়াচড়া: তীর / WASD · পাথর: Space বা মাউস · ছুট: Shift': 'Move: arrows / WASD · Stone: Space or mouse · Dash: Shift',
  'ইশ!': 'Oh no!', 'আবার খেলো': 'Play again', 'শেষ চেকপয়েন্ট থেকে শুরু হবে': 'You will start from the last checkpoint',
  'জীবন': 'Lives', 'থামাও': 'Pause', 'পাথর ছোড়ো': 'Throw a stone', 'জোরে সাঁতার': 'Swim fast',
  'অধ্যায়': 'Chapter', 'ছবি': 'Picture', 'হালকা আলো': 'light effects off',
  'সমাপ্ত': 'The End', 'আহিকে পাওয়া গেছে': 'Ahiii is found', 'চিঠি': 'Letters', 'মুক্তা': 'Pearls', 'তোয়ালেওয়ালা কচ্ছপটার নাম টিফ্ফি': 'The turtle with the towel is called Tiffy',
  'সঙ্গীত ও শব্দ (CC0 / পাবলিক ডোমেইন)': 'Music and sounds (CC0 / public domain)', 'তিমির গান আসল রেকর্ডিং।': 'The whale song is a real recording.',
  'খোলসটা উল্টায়ে গেছে। মনটা কিন্তু ভাঙে নাই।': 'The shell is upside down. The heart is not broken.',
  'আহি এখনো অপেক্ষা করতেছে।': 'Ahiii is still waiting.', 'আস্তে চলো, কিন্তু থামবা না।': 'Go slowly, but never stop.', 'লালু বলছে: ওঠ দোস্ত, আরেকবার!': 'Lalu says: up you get, buddy, once more!', 'কালকে না। আজকেই!': 'Not tomorrow. Today!',

  // Hints
  'এই নে, একটু জোর পা!': 'Here, get some strength back!', 'আমি আছি তো!': "I'm right here!", 'হার মানিস না দোস্ত!': "Don't give up, buddy!", '২৫টা মুক্তা! একটা হার্ট!': '25 pearls! One heart!',
  'চেকপয়েন্ট! সব হার্ট ফিরে এসেছে': 'Checkpoint! All hearts are back',
  'ফাটা পাথর: পাথর ছোড়ো বা "ছুট" দিয়ে ভাঙো': 'Cracked rocks: throw stones or Dash to break them', 'ফাটা পাথর: Space দিয়ে পাথর ছোড়ো, বা Shift দিয়ে ছুটে ভাঙো': 'Cracked rocks: throw with Space, or dash through with Shift',
  'বাম পাশে আঙুল রেখে সাঁতার কাটো': 'Put your thumb on the left side to swim', 'তীর বা WASD দিয়ে সাঁতার কাটো': 'Swim with the arrows or WASD',
  'গোলাপি বাটনে পাথর ছোড়ো, নীল বাটনে জোরে ছুট': 'Pink button throws a stone, blue button dashes', 'Space দিয়ে পাথর, Shift দিয়ে জোরে ছুট': 'Space throws a stone, Shift dashes',
  'ও লাফ দিলে উপরে থাকো! ঢেউ নিচ দিয়ে যায়': 'Stay high when he jumps! The wave runs along the floor', 'ঘন শ্যাওলায় লুকালে হাঙর তোমাকে হারিয়ে ফেলে': 'Sharks lose you when you hide in thick kelp',
  'থামবা না! ফাটা পাথর "ছুট" দিয়ে ভাঙো': "Don't stop! Break cracked rocks with Dash", 'থামবা না! ফাটা পাথর Shift দিয়ে ভাঙো': "Don't stop! Break cracked rocks with Shift",
  'অন্ধকারে মাছের আলোটা কিন্তু ফাঁদ। সাবধান!': "That fish's light in the dark is a trap. Careful!", 'লাল দাগ দেখলে সরে যাও! কালির গোলা পাথর দিয়ে ভাঙা যায়': 'Get out of the red zones! Stones can break the ink balls',

  // Intro
  'আমার আহিই টা কই?': 'Where is my Ahiii?',
  'আবার শুরু হইলো! তিন দিন ধরে তোয়ালে মাথায় দিয়ে এক কথা, "আহিই টা কই, আহিই টা কই"!': 'Here we go again! Three days with a towel on your head, and only "where is Ahiii, where is Ahiii"!',
  'ওকে ছাড়া কিচ্ছু ভালো লাগে না রে, লালু...': 'Nothing feels right without her, Lalu...',
  'এই শোনো না! আজকে বিচে যাবা আমার সাথে? সূর্যাস্ত দেখবো!': "Hey, listen! Come to the beach with me today? Let's watch the sunset!",
  'উঁ... আরেকটু ঘুমাই। কালকে যাই?': 'Mm... let me sleep a bit more. Tomorrow, okay?', 'তুমি না! সবসময় খালি "কালকে"!': 'Oh, you! It is always "tomorrow"!',
  'হে হে হে... "কালকে"? কালকে আর আসবে না!': 'Heh heh heh... "Tomorrow"? There will be no tomorrow!', 'তোয়ালে মিয়াআআ! বাঁচাওওও!': 'Mister Toweeel! Heeelp!',
  'শোন! এইভাবে বসে থাকলে ও ফিরবে না!': "Listen! She won't come back if you just sit here!", 'ইউ হ্যাভ টু ফাইট! ইউ হ্যাভ টু লুক ফর আহি!': 'You have to fight! You have to look for Ahiii!',
  '...ঠিক বলছিস।': "...You're right.", 'আর কালকে না। আজকেই!': 'No more tomorrow. Today!', 'এই তো! আমিও যাবো তোর সাথে। চল!': "That's it! I'm coming with you. Let's go!",

  // Letters
  '"তুমি এই চিঠি পেলে বুঝবো, তুমি অবশেষে উঠে দাঁড়াইছো। আমি জানতাম!"': '"If you found this letter, you finally got up. I knew you would!"',
  '"এইখানে প্রথম দেখা হইছিলো আমাদের, মনে আছে? তুমি তখনও ঘুমাচ্ছিলা।"': '"This is where we first met, remember? You were asleep then, too."',
  '"ভয় পেও না। আমি তোমার তোয়ালের একটা সুতা সাথে রাখছি।"': '"Don\'t be afraid. I kept one thread of your towel with me."',
  '"হাঙর দেখলে শ্যাওলার ভিতরে ঢুকে যাবা। বুদ্ধিটা কিন্তু আমার!"': '"If you see a shark, slip into the kelp. That was my idea, by the way!"',
  '"তুমি আস্তে চলো, কিন্তু থামো না। এইটাই আমার সবচেয়ে ভালো লাগে।"': '"You go slowly, but you never stop. That is what I like most."',
  '"দাঁতাল আসলে খারাপ না। ওর চোখে আমি কান্না দেখছি।"': '"Fang isn\'t really bad. I saw tears in his eyes."',
  '"এখানে খুব অন্ধকার। কিন্তু চোখ বন্ধ করলে তোমাকে দেখি, আর আলো হয়ে যায়।"': '"It is very dark here. But when I close my eyes I see you, and there is light."',
  '"অক্টোরাজ রাতে একা একা কাঁদে। কেউ ওর সাথে কখনো কথা বলে নাই।"': '"King Octo cries alone at night. Nobody has ever talked to him."',
  '"সূর্যাস্তটা এখনো বাকি আছে কিন্তু। আমি অপেক্ষা করতেছি। — তোমার আহি"': '"We still have a sunset to watch. I am waiting. — Your Ahiii"',

  // 1: Coral Garden
  'প্রবাল বাগান': 'Coral Garden', 'যেখান থেকে সব শুরু': 'Where it all begins',
  'আরে, তোয়ালে মিয়া! তুই বের হইছিস? সূর্য কোন দিকে উঠলো আজ?': 'Well, Mister Towel! You came out? Which side did the sun rise on today?', 'খালা, আমার আহিই টা কই?': 'Auntie, where is my Ahiii?',
  'গোলাপি মেয়েটা? একটা কালো ছায়া টেনে নিয়ে গেল পুব দিকে... চিৎকারটা এখনো কানে লাগে।': 'The pink girl? A dark shadow dragged her off to the east... I can still hear her scream.',
  'সামনে ফাটা পাথরের দেয়াল। ঢিল মার, নাইলে জোরে ছুটে ধাক্কা দে, ভেঙে যাবে!': 'There is a wall of cracked rock ahead. Throw stones at it, or dash into it, and it will break!',
  'আহি? খুব মিষ্টি মেয়ে!': 'Ahiii? Such a sweet girl!', 'সামনে সর্দার বসে আছে... সাবধান!': 'The Captain sits up ahead... careful!',
  'হে হে হে! দাঁড়া, দাঁড়া! এই গেট দিয়ে কেউ যায় না!': 'Heh heh heh! Stop right there! Nobody goes through this gate!', 'সরেন ভাই। আমি আহিকে খুঁজতে যাচ্ছি।': 'Move aside, please. I am going to find Ahiii.',
  'জানি তো! অক্টোরাজ আমারে এক সিন্দুক মুক্তা দিছে। কাজ একটাই, তোরে আটকানো!': 'I know! King Octo gave me a whole chest of pearls. My only job is to stop you!',
  'সারাজীবন বালি খুঁড়ে একটা মুক্তাও পাই নাই। আজকে আমি বড়লোক! হে হে হে!': 'I dug sand all my life and never found one pearl. Today I am rich! Heh heh heh!',
  'আর মেয়েটা? যাওয়ার সময় কী কান্না! "তোয়ালে মিয়া আসবে, আসবে"... কেউ আসে নাই!': 'And the girl? How she cried! "Mister Towel will come, he will come"... Nobody came!', '...আসছি তো।': '...I came.',
  'উফ! থাম থাম থাম! হার মানলাম!': 'Ouch! Stop, stop, stop! I give up!', 'সর্দার, তোমার মুক্তা তো কাচের! এই দেখো, ভেঙে গেল!': 'Captain, your pearls are made of glass! Look, they broke!',
  'কী?! নকল?! ওই আট-পাওয়ালা আমারেও ঠকাইছে!': 'What?! Fakes?! That eight-legged crook fooled me, too!', 'আহি কই?': 'Where is Ahiii?',
  'অন্ধকার খাদে নিয়ে গেছে। শ্যাওলার বন পার হয়ে যাইতে হবে। কিন্তু সাবধান... ওই বন দাঁতালের।': 'He took her to the Dark Trench. You must cross the Kelp Forest. But careful... that forest belongs to Fang.',
  'যা ভাই। আর শোন... মেয়েটা কাঁদতে কাঁদতেও তোর নামই নিতেছিলো।': 'Go, brother. And listen... even while she cried, it was your name she called.',

  // 2: Kelp Forest and the chase
  'শ্যাওলার বন': 'Kelp Forest', 'দাঁতালের এলাকা': "Fang's territory", 'শ্শ্! আস্তে কথা বলো। এই বনে দাঁতালের দল ঘোরে।': "Shh! Keep your voice down. Fang's gang swims in this forest.",
  'আমি আহিকে খুঁজতেছি। গোলাপি, মাথায় লাল ফিতা।': 'I am looking for Ahiii. Pink, with a red bow on her head.',
  'দেখছি। ও খুব সাহসী মেয়ে। টেনে নিয়ে যাওয়ার সময়ও বোতলে চিঠি ভরে ছুড়ে দিচ্ছিলো।': 'I saw her. A very brave girl. Even while she was dragged away, she kept throwing out letters in bottles.',
  'ঘন শ্যাওলার ভিতরে ঢুকলে হাঙর তোমাকে দেখতে পায় না। মনে রাইখো।': "Sharks can't see you inside thick kelp. Remember that.", 'আমি কিছু দেখি নাই, কিছু জানি নাই!': 'I saw nothing, I know nothing!',
  'এই... পানি কাঁপতেছে কেন?': 'Hey... why is the water shaking?', 'হে হে হে... গন্ধ পাইছি। কচ্ছপের গন্ধ।': 'Heh heh heh... I smell something. I smell turtle.', '...লালু। আস্তে আস্তে পিছা।': '...Lalu. Back away slowly.',
  'জানিস, এই সাগরে আমি সবচেয়ে একা। আমাকে দেখলেই সবাই পালায়। জন্মদিনেও কেউ আসে নাই।': 'You know, I am the loneliest one in this sea. Everyone flees when they see me. Nobody even came to my birthday.',
  'অক্টোরাজ কথা দিছে, তোকে ধরে দিলে ও আমার বন্ধু হবে। আমার প্রথম বন্ধু!': 'King Octo promised: if I catch you, he will be my friend. My very first friend!', 'তাই... মাফ করিস। হে হে... দৌড়া!': 'So... forgive me. Heh heh... RUN!',
  'দৌড়া!': 'Run!', 'পিছনে তাকাইও না': "Don't look back", 'আআহ! আটকে গেছি! নড়তে পারতেছি না!': "Aaah! I'm stuck! I can't move!", 'বাঁচলাম! চল পালাই!': "We're safe! Come on, let's get out of here!",
  '...ও এইভাবে থাকলে মরে যাবে, লালু।': "...He won't survive like this, Lalu.", 'যা না! হাসবি না? সবাই তো হাসে।': "Just go! Aren't you going to laugh? Everybody laughs.",
  'আমিও আগে শুধু বসে থাকতাম। একা একা খুব খারাপ লাগে, জানি।': 'I used to just sit there, too. I know how bad it feels to be alone.', 'তুই... আমাকে বাঁচাইলি? আমি তো তোরে খাইতে আসছিলাম!': 'You... saved me? But I came to eat you!',
  'বন্ধু কিনে পাওয়া যায় না রে। এমনি এমনি হয়।': "You can't buy a friend. It just happens.", '...কেউ আমাকে কোনোদিন এইভাবে বলে নাই।': '...Nobody ever talked to me like that.',
  'সামনে অন্ধকার খাদ। অক্টোরাজের আট হাত, আর কালির বিষ। দরকার হইলে একটা ডাক দিস। আমি আসবো।': 'The Dark Trench is ahead. King Octo has eight arms and poison ink. If you need me, just call. I will come.',

  // 3: Dark Trench and the last fight
  'অন্ধকার খাদ': 'Dark Trench', 'যেখানে আলো পৌঁছায় না': 'Where no light reaches', 'আলো দেখে কাছে যাইও না। সব আলো ভালো না!': "Don't follow the lights. Not every light is good!",
  'আর কিচ্ছু দেখা যায় না রে... আমার ভয় করতেছে।': "I can't see a thing anymore... I'm scared.", 'আমারও। তবু চল। ভয় পাইলেও আগানো যায়।': "Me too. Let's go anyway. You can be scared and still move forward.",
  'কে রে... এত নিচে, এত ছোট্ট একটা বুক নিয়ে?': 'Who is there... so deep down, with such a small heart?', 'আমি আহিকে খুঁজতে আসছি। আমার জন্য ও হারায়ে গেছে।': 'I came to find Ahiii. She is lost because of me.',
  'ওর গান আমি শুনি। প্রতি রাতে গায়। তোর জন্য।': 'I hear her songs. She sings every night. For you.',
  'অক্টোরাজ একসময় ছোট্ট একটা বাচ্চা ছিলো। কেউ ওর সাথে খেলতো না। একা থাকতে থাকতে মনটা কালি হয়ে গেছে।': 'King Octo was a tiny child once. Nobody would play with him. Alone for so long, his heart turned to ink.',
  'ওকে হারাতে পাথর লাগবে। কিন্তু ওকে থামাতে... অন্য কিছু লাগবে। আয়, পিঠে ওঠ।': 'To beat him you need stones. But to stop him... you need something else. Come, climb on my back.',
  'অক্টোরাজের গুহা': "King Octo's Lair", 'শেষ লড়াই': 'The last fight', 'তুমি?! তুমি সত্যি আসছো?!': 'You?! You really came?!', 'আহি!!': 'Ahiii!!',
  'হে হে হে... হা হা হা! তাহলে এই সেই তোয়ালেওয়ালা কচ্ছপ!': 'Heh heh heh... ha ha ha! So this is the turtle with the towel!',
  'একশ বছর আমি এই অন্ধকারে একা। কেউ আসে নাই। একদিন উপর থেকে একটা হাসির শব্দ আসলো... আলোর মতো।': 'A hundred years alone in this darkness. Nobody came. Then one day I heard a laugh from above... like light.',
  'তাই ওকে নিয়ে আসছি। এখন ও শুধু আমার জন্য হাসবে!': 'So I took her. Now she will laugh only for me!', 'জোর করে কাউকে হাসানো যায় না, অক্টোরাজ!': "You can't force anyone to laugh, King Octo!",
  '"কালকে" বলতে বলতে ওকে হারাইছি। আজকে আর না।': 'I lost her by always saying "tomorrow". Not today.', 'হে হে হে! ভালোই তো ঢিল মারিস! এবার দেখ আসল অন্ধকার!': 'Heh heh heh! You throw well! Now see what real darkness is!',
  'এই তোয়ালে মিয়া! হাল ছাড়বা না! আমিও লড়তেছি তোমার সাথে!': "Hey, Mister Towel! Don't you give up! I'm fighting with you!", 'আর পারতেছি না রে...': "I can't go on...", 'আর একটু। আর মাত্র একটু।': 'A little more. Just a little more.',
  'এই অক্টো! আমার বন্ধুর গায়ে হাত দিবি না!': 'Hey, Octo! Hands off my friend!', 'দাঁতাল?! তুইও?!': 'Fang?! You, too?!', 'হে হে হে... এইবার হাসিটা ভালো কাজের জন্য!': 'Heh heh heh... this time I laugh for a good cause!',
  'দাঁতাল আসছে!': 'Fang is coming!', 'সাবাশ দাঁতাল!': 'Well done, Fang!', 'না... না! ও চলে গেলে আমি আবার একা হয়ে যাবো...': 'No... no! If she leaves, I will be alone again...',
  'আরে! এইটুকু একটা বাচ্চা ছিলো ভিতরে?!': 'What! There was such a tiny kid inside?!', 'আমি শুধু... একটা বন্ধু চাইছিলাম... সরি...': 'I only... wanted a friend... sorry...',
  'এত দেরি করলা কেন?': 'What took you so long?', '...তোয়ালেটা খুঁজে পাচ্ছিলাম না।': "...I couldn't find my towel.", 'হি হি! তোমার গলাতেই তো বাঁধা, বোকা!': 'Hee hee! It is tied around your neck, silly!',
  'আহি। আমি আর কখনো "কালকে" বলবো না।': 'Ahiii. I will never say "tomorrow" again.', 'এই ছোট্ট। বন্ধু লাগলে টেনে আনতে হয় না, শুধু ডাক দিতে হয়।': "Hey, little one. If you want a friend, you don't drag them here. You just ask.",
  'তুমি... আমার সাথে খেলবা?': 'Will you... play with me?', 'আগে চলো, সূর্যাস্ত দেখে আসি। সবাই মিলে!': "First let's go and watch the sunset. All of us!", 'ইয়েএএ!': 'Yaaay!',

  // Ending
  'বাড়ি ফেরার পথে': 'On the way home', 'সবাই মিলে': 'All together',
  'দেখছো? সূর্যটা কেমন আস্তে আস্তে পানিতে নামতেছে...': 'See? How slowly the sun sinks into the water...', 'সূর্যটাও আমার মতো। আস্তে চলে।': 'The sun is like me. It goes slowly.',
  'হি হি! কিন্তু ঠিক সময়ে ঠিকই পৌঁছায়।': 'Hee hee! But it always arrives on time.', 'ঠান্ডা লাগতেছে একটু...': "I'm a little cold...",
  'এই নাও। তোয়ালেটা আজকে থেকে আমাদের দুইজনের।': 'Here. From today the towel belongs to both of us.',
  'সবাই তোমাকে "তোয়ালে মিয়া" ডাকে। তোমার আসল নামটা কেউ জিজ্ঞেসই করে নাই, না?': 'Everybody calls you "Mister Towel". Nobody ever asked for your real name, did they?', 'না... কেউ কোনোদিন করে নাই।': 'No... nobody ever did.',
  'আমি তো জানি। টিফ্ফি। আমার তোয়ালেওয়ালা টিফ্ফি।': 'But I know it. Tiffy. My Tiffy with the towel.', 'কালকে আবার আসবা?': 'Will you come again tomorrow?',
  'কালকে, পরশু, তার পরের দিনও। প্রতিদিন।': 'Tomorrow, and the day after, and the day after that. Every day.',
  'সবগুলা চিঠি খুঁজে পাইছো?! তাহলে শেষ কথাটাও শোনো... তুমিই আমার ঘর।': 'You found every letter?! Then hear the last line, too... You are my home.',
};

const Lang = (() => {
  let en = false;
  try { en = localStorage.getItem('ahi-lang') === 'en'; } catch { /* storage blocked */ }
  const texts = []; // [node, bangla]
  const labels = [];
  const isBangla = /[\u0980-\u09ff]/;
  /** Remembers the fixed words of the page once */
  function collect() {
    const walk = document.createTreeWalker($('app'), NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) if (isBangla.test(walk.currentNode.data)) texts.push([walk.currentNode, walk.currentNode.data]);
    for (const el of document.querySelectorAll('[aria-label]')) labels.push([el, el.getAttribute('aria-label')]);
  }
  function apply() {
    if (!texts.length) collect();
    for (const [node, words] of texts) node.data = words.replace(words.trim(), tr(words.trim()));
    for (const [el, words] of labels) el.setAttribute('aria-label', tr(words));
    document.title = tr('আহির খোঁজে');
    document.documentElement.lang = en ? 'en' : 'bn';
    for (const el of document.querySelectorAll('.lang')) el.textContent = en ? 'বাংলা' : 'English';
  }
  function toggle() {
    en = !en;
    try { localStorage.setItem('ahi-lang', en ? 'en' : 'bn'); } catch { /* storage blocked */ }
    apply();
  }
  return {apply, toggle, get en() { return en; }};
})();
const tr = (words) => (Lang.en && EN[words]) || words;
