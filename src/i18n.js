const AR={
"Open a new café":"افتح مقهى جديداً","A cozy midnight café to share with friends.":"مقهى منتصف الليل الدافئ لتشاركه مع أصدقائك.",
"Pull up a chair":"تفضّل بالجلوس","Nickname":"اللقب","Enter café":"ادخل المقهى","in café":"في المقهى","typing…":"يكتب…",
"Say something…":"قل شيئاً…","Chat is locked":"الدردشة مقفلة","You are muted":"تم كتم صوتك","Cheers!":"في صحتك!","Copy invite link":"نسخ رابط الدعوة",
"Café style":"مظهر المقهى","Lighting warmth":"دفء الإضاءة","Rain intensity":"شدة المطر","Your avatar":"شخصيتك",
"Ambient mixer (local)":"مازج الأجواء (محلي)","Hangout timer (synced)":"مؤقت الجلسة (متزامن)","Focus 25":"تركيز 25","Break 5":"استراحة 5","Stop":"إيقاف",
"Draw!":"تعادل!","wins!":"فاز!","New round":"جولة جديدة","Score":"النتيجة","Draws":"تعادلات","Sticky note…":"ملاحظة لاصقة…",
"First two to pick play head-to-head":"أول لاعبَين يختاران يتواجهان","Need two players to pick!":"يلزم لاعبان للاختيار!","Shoot!":"الآن!",
"Restart":"إعادة","Start round":"ابدأ الجولة","Wins":"الانتصارات","Draw card":"اسحب بطاقة","Reveal answer":"اكشف الإجابة",
"Queue is empty":"القائمة فارغة","Built-in lo-fi":"موسيقى لو-فاي مدمجة","YouTube or .mp3 link":"رابط يوتيوب أو .mp3","Add":"إضافة",
"Play, pause, skip and queue are synced for everyone. YouTube restarts the video when resumed.":"التشغيل والإيقاف والتخطي والقائمة متزامنة للجميع. يوتيوب يعيد الفيديو من البداية عند الاستئناف.",
"Paste a YouTube link or a direct audio link (.mp3, .ogg, .wav…)":"الصق رابط يوتيوب أو رابط صوت مباشر (.mp3 أو .ogg أو .wav…)",
"You were removed from this café by an admin.":"أزالك المشرف من هذا المقهى.",
"Admin dashboard":"لوحة الإدارة","Password must be at least 4 characters":"كلمة المرور 4 أحرف على الأقل","Wrong password":"كلمة المرور خاطئة",
"No admin yet. Set a password to become this café's admin.":"لا يوجد مشرف بعد. عيّن كلمة مرور لتصبح مشرف هذا المقهى.","Enter the admin password.":"أدخل كلمة مرور المشرف.",
"Admin password":"كلمة مرور المشرف","Set password":"تعيين كلمة المرور","Unlock":"فتح","Chat":"الدردشة","Lock chat":"قفل الدردشة","Unlock chat":"فتح الدردشة",
"Clear all messages":"مسح كل الرسائل","Tap again to confirm":"اضغط مرة أخرى للتأكيد","Active users":"المستخدمون النشطون","Kick":"طرد","Mute":"كتم","Unmute":"إلغاء الكتم",
"You":"أنت","Removed users":"المستخدمون المطرودون","Unban":"رفع الحظر","Messages":"الرسائل","No messages":"لا توجد رسائل","Log out of admin":"تسجيل الخروج من الإدارة","Muted":"مكتوم"};
let lang=localStorage.vclang||"en";
export const getLang=()=>lang;
export const setLang=l=>{lang=l;localStorage.vclang=l;document.documentElement.dir=l==="ar"?"rtl":"ltr";document.documentElement.lang=l};
export const t=s=>(lang==="ar"&&AR[s])||s;
