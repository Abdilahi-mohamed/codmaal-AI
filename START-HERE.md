# Codmaal AI

[Hagaha Baro, Ku shaqee iyo maamulka akoonnada](docs/VOICE-GUIDE.md)

Fur Terminal gudaha galka Codmaal, halka package.json yaallo. Isticmaal Node.js 22.14 ama ka cusub.

## Tijaabo degdeg ah

~~~powershell
npm.cmd test
npm.cmd run demo
~~~

Tijaabooyinkani waxay isticmaalaan xog ku meel gaar ah. Uma baahna Atlas ama furaha AI.

## Admin panel iyo backend

~~~powershell
npm.cmd install
npm.cmd run local
~~~

Fur http://localhost:5173. Maamulka gudaha si toos ah ayuu u furmaa. Haddii furaha la weydiiyo isticmaal PLATFORM_ADMIN_TOKEN ee backend/.env. Haddii aad ZIP cusub ka shaqaynayso, amarka local wuxuu kuu abuurayaa furaha. Ha wadaagin. Tijaabada local waxay xogta ku haysaa xusuusta oo keliya. Xogtu way tirmaysaa marka server-ku istaago.

## Appka React Native

Appka wuxuu ku jiraa frontend. Ku qor EXPO_PUBLIC_API_URL gudaha frontend/.env adigoo isticmaalaya cinwaanka backend-ka oo ku dhammaada /api. Telefoonka isticmaalaya Wi-Fi waa inuu gaadhi karaa cinwaankaas. Local wuxuu ku kooban yahay kombiyuutarka. Isticmaal HTTPS marka xog dhab ah la isticmaalayo.

~~~powershell
npm.cmd run frontend
~~~

## Adeegyada tooska ah

Jooji local ka hor intaadan bilaabin dev. Gudaha `backend/.env`, geli `OPENROUTER_API_KEY` oo isticmaal `MONGODB_URI`-ga mashruuca. Haddii faylkaasi maqan yahay, ka bilow `backend/.env.example`.

Windows-ka, amarka koowaad wuxuu rakibayaa Python iyo labada model ee Soomaaliga. Amarka labaad wuxuu bilaabayaa admin panel-ka iyo backend-ka.

~~~powershell
node scripts/install-voice.mjs
npm.cmd run dev
~~~

Ka eeg `http://localhost:4000/api/health` xaaladda MongoDB (`persistent`), OpenRouter (`ai`), iyo moodooyinka codka (`stt`, `tts`). Calaamadda `ai` waxay sheegaysaa in furaha la dejiyey. Codsi ka dir app-ka si aad u tijaabiso furaha. MMS-TTS Somali wuxuu leeyahay shatiga CC BY-NC 4.0, waxaana loo adeegsadaa tijaabooyinka aan ganacsiga ahayn.

Faahfaahin dheeraad ah ka eeg README.md, docs/STRUCTURE.md iyo docs/STATUS.md.

