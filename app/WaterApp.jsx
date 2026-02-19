import { useState, useEffect, useRef } from "react";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmtP = n => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so'm";
const fmtD = d => new Date(d).toLocaleDateString("ru-RU", { day:"2-digit", month:"short" });
const API_KEY = "361152a7-6ee2-4444-99d3-07de25adedc1";

function applyPhoneMask(digits) {
  const d = digits.replace(/\D/g,"").substring(0,12);
  if (!d) return "";
  let out = "+";
  if (d.length >= 1) out += d.substring(0,3);
  if (d.length > 3)  out += " " + d.substring(3,5);
  if (d.length > 5)  out += " " + d.substring(5,8);
  if (d.length > 8)  out += " " + d.substring(8,10);
  if (d.length > 10) out += " " + d.substring(10,12);
  return out;
}

// Placeholder images from picsum with seller-specific seeds
const IMG = {
  logo:  id => `https://picsum.photos/seed/wlogo${id}/80/80`,
  water: id => `https://picsum.photos/seed/wwater${id}/400/180`,
  gift:  id => `https://picsum.photos/seed/wgift${id}/60/60`,
  avatar:id => `https://picsum.photos/seed/wavatar${id}/48/48`,
};

// ─── i18n ─────────────────────────────────────────────────────────────────────
const T = {
  uz:{
    welcome:"Xush kelibsiz!",welcomeSub:"Sifatli suv yetkazib berishni boshlash uchun hududingizni tanlang",
    selectRegion:"Hududni tanlang",continue:"Davom etish",
    navHome:"Bosh sahifa",navSubs:"Obunalar",navOrders:"Buyurtmalar",navProfile:"Profil",navMap:"Xarita",
    searchPlaceholder:"Sotuvchi qidirish...",
    filterAll:"Barchasi",filterFiltered:"Filtrlangan",filterUnderground:"Yer osti",filterSpring:"Buloq",filterMixed:"Aralash",
    sortRating:"Reyting",sortPrice:"Narx",sortDistance:"Masofa",
    sellers:"sotuvchi",nearby:"Yaqin",free:"Bepul",from:"dan",perBottle:"/ botilka",
    subscribe:"Obuna bo'lish",deposit:"Garov",products:"mahsulot",
    noResults:"Sotuvchi topilmadi",tryOther:"Boshqa so'z kiriting",
    mySubs:"Mening obunalarim",noSubs:"Hali obuna yo'q",noSubsHint:"Sotuvchilarni ko'rib, obuna bo'ling",
    goSellers:"Sotuvchilarga o'tish",subActive:"Faol",subCancelled:"Bekor qilingan",
    subPending:"Kutilmoqda",subRejected:"Rad etilgan",
    bottles:"botilka",delivered:"yetkazilgan",purchased:"sotib olingan",
    cancelSub:"Bekor qilish",reactivate:"Qayta faollashtirish",manageSub:"Boshqarish",
    bottleBalance:"Botilka balansi",depositAccount:"Garov hisobi",
    bottlesGiven:"Berilgan",bottlesReturned:"Qaytarilgan",bottlesLost:"Yo'qolgan",totalPaid:"Jami to'langan",
    orderHistory:"Buyurtmalar tarixi",noOrders:"Buyurtmalar yo'q",noOrdersHint:"Buyurtmalar bu yerda ko'rinadi",
    orderPending:"Kutilmoqda",orderConfirmed:"Tasdiqlangan",orderDelivered:"Yetkazildi",orderCancelled:"Bekor qilindi",
    total:"Jami",deliveryFee:"Yetkazib berish",discount:"Chegirma",
    profile:"Mening profilim",region:"Hudud",language:"Til",logout:"Chiqish",
    about:"Haqida",waterSource:"Suv manbai",delivery:"Yetkazib berish",
    reviews:"sharh",depositNote:"Garov qaytariladi",certificates:"Sertifikatlar",address:"Manzil",discounts:"Chegirmalar",
    comments:"Sharh",noComments:"Hali sharh yo'q",writeComment:"Sharh yozish",
    yourComment:"Sharhingizni yozing...",submitComment:"Yuborish",
    wizTitle:"Obuna bo'lish",step1:"Shartnoma",step2:"Ma'lumotlar",step3:"Manzil",step4:"Reja",
    fullName:"To'liq ism",phone:"Telefon",phonePlaceholder:"+998 XX XXX XX XX",
    back:"Orqaga",next:"Keyingisi",finish:"Rasmiylashtirish",
    nameRequired:"Ism kiritilishi shart",phoneRequired:"Telefon kiritilishi shart",
    addressRequired:"Manzil kiritilishi shart",phoneInvalid:"Telefon noto'g'ri formatda",
    searchAddress:"Manzil kiriting yoki xaritada tanlang",
    useLocation:"Joriy joylashuvni ishlatish",addressConfirmed:"Manzil tasdiqlandi",
    selectPlan:"Rejani tanlang",bottlesCount:"ta botilka",totalCost:"Umumiy narx",
    youGet:"Siz olasiz",discountLabel:"chegirma",mostPopular:"Ommabop",recommended:"Tavsiya",
    successTitle:"Tabriklaymiz! 🎉",successMsg:"Obunangiz muvaffaqiyatli rasmiylashtirildi. Sotuvchi tez orada siz bilan bog'lanadi.",
    backHome:"Bosh sahifaga qaytish",
    contractTitle:"Shartnoma",readContract:"Shartnomani o'qing va tasdiqlang",
    contractAgree:"Men shartnoma shartlariga roziman",contractRequired:"Iltimos shartnomani tasdiqlang",
    mapTitle:"Sotuvchilar xaritasi",allSellers:"Barcha sotuvchilar",nearYou:"Siz yaqinida",
    allowLocation:"Joylashuvni ruxsat bering",locationHint:"Yaqin sotuvchilarni ko'rish uchun",
    openSeller:"Ko'rish",kmAway:"km",viewCert:"Sertifikatni ko'rish",close:"Yopish",
  },
  ru:{
    welcome:"Добро пожаловать!",welcomeSub:"Выберите регион для начала доставки чистой воды",
    selectRegion:"Выберите регион",continue:"Продолжить",
    navHome:"Главная",navSubs:"Подписки",navOrders:"Заказы",navProfile:"Профиль",navMap:"Карта",
    searchPlaceholder:"Поиск продавца...",
    filterAll:"Все",filterFiltered:"Фильтрованная",filterUnderground:"Подземная",filterSpring:"Родниковая",filterMixed:"Смешанная",
    sortRating:"Рейтинг",sortPrice:"Цена",sortDistance:"Расстояние",
    sellers:"продавцов",nearby:"Рядом",free:"Бесплатно",from:"от",perBottle:"/ бутылка",
    subscribe:"Подписаться",deposit:"Залог",products:"товара",
    noResults:"Продавцы не найдены",tryOther:"Попробуйте другой запрос",
    mySubs:"Мои подписки",noSubs:"Подписок пока нет",noSubsHint:"Просмотрите продавцов и подпишитесь",
    goSellers:"Перейти к продавцам",subActive:"Активная",subCancelled:"Отменена",
    subPending:"Ожидает",subRejected:"Отклонена",
    bottles:"бутылок",delivered:"доставлено",purchased:"куплено",
    cancelSub:"Отменить",reactivate:"Возобновить",manageSub:"Управление",
    bottleBalance:"Баланс бутылок",depositAccount:"Залоговый счёт",
    bottlesGiven:"Выдано",bottlesReturned:"Возвращено",bottlesLost:"Утеряно",totalPaid:"Всего оплачено",
    orderHistory:"История заказов",noOrders:"Заказов нет",noOrdersHint:"Здесь будут отображаться ваши заказы",
    orderPending:"Ожидает",orderConfirmed:"Подтверждён",orderDelivered:"Доставлен",orderCancelled:"Отменён",
    total:"Итого",deliveryFee:"Доставка",discount:"Скидка",
    profile:"Мой профиль",region:"Регион",language:"Язык",logout:"Выйти",
    about:"О нас",waterSource:"Источник",delivery:"Доставка",
    reviews:"отзывов",depositNote:"Залог возвращается",certificates:"Сертификаты",address:"Адрес",discounts:"Скидки",
    comments:"Отзывы",noComments:"Пока нет отзывов",writeComment:"Написать отзыв",
    yourComment:"Напишите ваш отзыв...",submitComment:"Отправить",
    wizTitle:"Оформить подписку",step1:"Договор",step2:"Данные",step3:"Адрес",step4:"План",
    fullName:"Полное имя",phone:"Телефон",phonePlaceholder:"+998 XX XXX XX XX",
    back:"Назад",next:"Далее",finish:"Оформить",
    nameRequired:"Введите имя",phoneRequired:"Введите телефон",
    addressRequired:"Укажите адрес",phoneInvalid:"Неверный формат телефона",
    searchAddress:"Введите адрес или выберите на карте",
    useLocation:"Использовать моё местоположение",addressConfirmed:"Адрес подтверждён",
    selectPlan:"Выберите план",bottlesCount:"бутылок",totalCost:"Общая стоимость",
    youGet:"Вы получите",discountLabel:"скидка",mostPopular:"Популярный",recommended:"Рекомендуем",
    successTitle:"Поздравляем! 🎉",successMsg:"Ваша подписка успешно оформлена. Продавец свяжется с вами в ближайшее время.",
    backHome:"На главную",
    contractTitle:"Договор",readContract:"Прочитайте и подтвердите договор",
    contractAgree:"Я согласен с условиями договора",contractRequired:"Пожалуйста, подтвердите договор",
    mapTitle:"Карта продавцов",allSellers:"Все продавцы",nearYou:"Рядом с вами",
    allowLocation:"Разрешить геолокацию",locationHint:"Чтобы видеть ближайших продавцов",
    openSeller:"Открыть",kmAway:"км",viewCert:"Просмотр",close:"Закрыть",
  }
};

const REGIONS = [
  {id:1,nameUz:"Toshkent shahri",nameRu:"г. Ташкент",icon:"🏙️"},
  {id:2,nameUz:"Toshkent viloyati",nameRu:"Ташкентская обл.",icon:"🌿"},
  {id:3,nameUz:"Samarqand viloyati",nameRu:"Самаркандская обл.",icon:"🏛️"},
  {id:4,nameUz:"Farg'ona viloyati",nameRu:"Ферганская обл.",icon:"🌾"},
  {id:5,nameUz:"Andijon viloyati",nameRu:"Андижанская обл.",icon:"🏭"},
  {id:6,nameUz:"Namangan viloyati",nameRu:"Наманганская обл.",icon:"🌳"},
  {id:7,nameUz:"Buxoro viloyati",nameRu:"Бухарская обл.",icon:"🕌"},
  {id:8,nameUz:"Xorazm viloyati",nameRu:"Хорезмская обл.",icon:"🏰"},
  {id:9,nameUz:"Qashqadaryo viloyati",nameRu:"Кашкадарьинская обл.",icon:"⛰️"},
  {id:10,nameUz:"Surxondaryo viloyati",nameRu:"Сурхандарьинская обл.",icon:"🌄"},
  {id:11,nameUz:"Jizzax viloyati",nameRu:"Джизакская обл.",icon:"🌻"},
  {id:12,nameUz:"Sirdaryo viloyati",nameRu:"Сырдарьинская обл.",icon:"💧"},
  {id:13,nameUz:"Navoiy viloyati",nameRu:"Навоийская обл.",icon:"⛏️"},
  {id:14,nameUz:"Qoraqalpog'iston",nameRu:"Каракалпакстан",icon:"🏜️"},
];

const SRC = {
  FILTERED_TAP:{uz:"Filtrlangan",ru:"Фильтрованная",icon:"💧"},
  UNDERGROUND:{uz:"Yer osti",ru:"Подземная",icon:"⛰️"},
  SPRING:{uz:"Buloq",ru:"Родниковая",icon:"🌿"},
  MIXED:{uz:"Aralash",ru:"Смешанная",icon:"🔄"},
};

const SELLERS = [
  {id:"s1",name:"AquaPure",desc:"Tog' buloqlaridan to'g'ridan-to'g'ri",descRu:"Прямо с горных источников",source:"SPRING",fee:0,rating:4.9,reviews:312,dist:1.2,badge:"TOP",color:"#0ea5e9",tags:["Ekologik","Sertifikat"],regionIds:[1,2,3],regionName:{uz:"Toshkent shahri",ru:"г. Ташкент"},districtName:{uz:"Yunusobod tumani",ru:"Юнусабадский р-н"},coords:[41.3425,69.3035],description:{uz:"AquaPure — 2015-yildan beri faoliyat yurituvchi, tog' buloqlaridan olingan sof suv yetkazib beruvchi kompaniya. Barcha mahsulotlarimiz xalqaro sifat standartlariga javob beradi.",ru:"AquaPure — компания, работающая с 2015 года, доставляющая чистую воду из горных источников."},products:[{name:"19L",price:12000,dep:15000,vol:19},{name:"20L",price:13000,dep:16000,vol:20}],discountRules:[{minBottles:50,pct:5,gifts:[]},{minBottles:100,pct:10,gifts:[{name:"Premium filtr",nameRu:"Премиум фильтр",imgId:"g1"}]},{minBottles:120,pct:15,gifts:[{name:"Premium filtr",nameRu:"Премиум фильтр",imgId:"g1"},{name:"Dispenser",nameRu:"Диспенсер",imgId:"g2"}]}],contacts:[{type:"PHONE",value:"+998 71 200 10 10"},{type:"TELEGRAM",value:"@aquapure_uz"},{type:"INSTAGRAM",value:"@aquapure.uz"}],certificates:[{type:"ISO 9001",issuedBy:"UzStandard",validUntil:"2027-01-01",docUrl:"https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF1"},{type:"GOST",issuedBy:"Davlat sanitariya",validUntil:"2026-06-01",docUrl:"https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF2"}],locationAddr:{uz:"Amir Temur ko'chasi 15, Yunusobod",ru:"ул. Амира Темура 15, Юнусабад"},depositPolicy:{uz:"19L botilka uchun 15 000 so'm garov. Qaytarilganda to'liq qaytariladi.",ru:"Залог 15 000 сум за 19L бутылку."},comments:[{id:"c1",author:"Dilnoza T.",avatar:"a2",rating:5,text:"Juda toza va mazali suv. Yetkazib berish ham tez.",date:"2026-02-01"},{id:"c2",author:"Bobur K.",avatar:"a3",rating:5,text:"Ikki yildan beri obunaman. Narxi ham qulay.",date:"2026-01-15"},{id:"c3",author:"Malika S.",avatar:"a4",rating:4,text:"Sifat yaxshi, lekin ba'zan kech yetkaziladi.",date:"2026-01-10"}]},
  {id:"s2",name:"CrystalFlow",desc:"Ko'p bosqichli filtrlash",descRu:"Многоступенчатая фильтрация",source:"FILTERED_TAP",fee:5000,rating:4.7,reviews:198,dist:0.8,badge:null,color:"#6366f1",tags:["Tez yetkazish"],regionIds:[1,4,5,6],regionName:{uz:"Toshkent shahri",ru:"г. Ташкент"},districtName:{uz:"Chilonzor tumani",ru:"Чиланзарский р-н"},coords:[41.2895,69.2301],description:{uz:"CrystalFlow zamonaviy 7 bosqichli filtrlash texnologiyasidan foydalanadi.",ru:"CrystalFlow использует современную 7-ступенчатую технологию фильтрации."},products:[{name:"19L",price:9500,dep:12000,vol:19},{name:"20L",price:10500,dep:13000,vol:20}],discountRules:[{minBottles:50,pct:5,gifts:[]},{minBottles:100,pct:8,gifts:[{name:"Dispenser",nameRu:"Диспенсер",imgId:"g3"}]},{minBottles:150,pct:12,gifts:[{name:"Dispenser",nameRu:"Диспенсер",imgId:"g3"},{name:"Kalendar",nameRu:"Календарь",imgId:"g4"}]}],contacts:[{type:"PHONE",value:"+998 71 250 20 20"},{type:"TELEGRAM",value:"@crystalflow_uz"}],certificates:[{type:"ISO 22000",issuedBy:"UzStandard",validUntil:"2026-12-01",docUrl:"https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF3"}],locationAddr:{uz:"Bunyodkor ko'chasi 8, Chilonzor",ru:"ул. Бунёдкор 8, Чиланзар"},depositPolicy:{uz:"19L botilka uchun 12 000 so'm garov.",ru:"Залог 12 000 сум за 19L бутылку."},comments:[{id:"c4",author:"Sardor M.",avatar:"a5",rating:5,text:"Eng yaxshi suv! Har doim vaqtida keladi.",date:"2026-02-08"},{id:"c5",author:"Nafisa R.",avatar:"a6",rating:4,text:"Narxi biroz qimmat lekin sifat ajoyib.",date:"2026-01-20"}]},
  {id:"s3",name:"DeepWell",desc:"200m artezian quduq",descRu:"Артезианская скважина 200м",source:"UNDERGROUND",fee:0,rating:4.8,reviews:445,dist:2.1,badge:"NEW",color:"#10b981",tags:["Minerallar"],regionIds:[1,2,7,8],regionName:{uz:"Toshkent viloyati",ru:"Ташкентская обл."},districtName:{uz:"Zangiota tumani",ru:"Зангиатинский р-н"},coords:[41.4201,69.185],description:{uz:"DeepWell 200 metr chuqurlikdagi artezian quduqdan olingan mineral suv yetkazib beradi.",ru:"DeepWell доставляет минеральную воду из артезианской скважины глубиной 200 метров."},products:[{name:"19L",price:11000,dep:14000,vol:19},{name:"20L",price:12000,dep:15000,vol:20}],discountRules:[{minBottles:50,pct:5,gifts:[]},{minBottles:100,pct:10,gifts:[{name:"Mineral analiz",nameRu:"Анализ минералов",imgId:"g5"}]},{minBottles:120,pct:13,gifts:[{name:"Mineral analiz",nameRu:"Анализ минералов",imgId:"g5"},{name:"Isitgich",nameRu:"Нагреватель",imgId:"g6"}]}],contacts:[{type:"PHONE",value:"+998 70 300 30 30"},{type:"INSTAGRAM",value:"@deepwell.uz"}],certificates:[{type:"GOST R 52109",issuedBy:"UzStandard",validUntil:"2027-03-01",docUrl:"https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF4"}],locationAddr:{uz:"Sanoat ko'chasi 3, Zangiota",ru:"ул. Саноат 3, Зангиата"},depositPolicy:{uz:"19L botilka uchun 14 000 so'm garov.",ru:"Залог 14 000 сум за 19L бутылку."},comments:[{id:"c6",author:"Jasur B.",avatar:"a7",rating:5,text:"Artezian suvi gerçekten ajoyib!",date:"2026-02-10"}]},
  {id:"s4",name:"NaturaMix",desc:"Buloq va yer osti kombinatsiyasi",descRu:"Комбинация источников",source:"MIXED",fee:3000,rating:4.5,reviews:87,dist:3.5,badge:null,color:"#f59e0b",tags:["Arzon"],regionIds:[3,9,10],regionName:{uz:"Samarqand viloyati",ru:"Самаркандская обл."},districtName:{uz:"Samarqand shahri",ru:"г. Самарканд"},coords:[39.6547,66.9758],description:{uz:"NaturaMix buloq va artezian suvlarini aralashtirib, optimal mineral tarkibga ega suv tayyorlaydi.",ru:"NaturaMix смешивает родниковую и артезианскую воду."},products:[{name:"19L",price:10500,dep:13000,vol:19},{name:"20L",price:11500,dep:14000,vol:20}],discountRules:[{minBottles:50,pct:5,gifts:[]},{minBottles:100,pct:9,gifts:[{name:"Filtr",nameRu:"Фильтр",imgId:"g7"}]}],contacts:[{type:"PHONE",value:"+998 66 200 40 40"},{type:"TELEGRAM",value:"@naturamix_samarkand"}],certificates:[{type:"ISO 9001",issuedBy:"UzStandard",validUntil:"2026-08-01",docUrl:"https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF5"}],locationAddr:{uz:"Registon ko'chasi 22, Samarqand",ru:"ул. Регистон 22, Самарканд"},depositPolicy:{uz:"19L botilka uchun 13 000 so'm garov.",ru:"Залог 13 000 сум за 19L бутылку."},comments:[]},
  {id:"s5",name:"PureSpring",desc:"Tog'li hududlardan tabiiy buloq suvi",descRu:"Натуральная родниковая вода",source:"SPRING",fee:0,rating:4.6,reviews:156,dist:1.7,badge:null,color:"#ec4899",tags:["Premium"],regionIds:[3,4,11],regionName:{uz:"Farg'ona viloyati",ru:"Ферганская обл."},districtName:{uz:"Farg'ona shahri",ru:"г. Фергана"},coords:[40.3842,71.7812],description:{uz:"PureSpring Farg'ona vodiysining tog'li hududlaridan tabiiy buloq suvini yetkazib beradi.",ru:"PureSpring доставляет природную родниковую воду из горных районов Ферганской долины."},products:[{name:"19L",price:13000,dep:16000,vol:19},{name:"20L",price:14000,dep:17000,vol:20}],discountRules:[{minBottles:50,pct:7,gifts:[]},{minBottles:100,pct:12,gifts:[{name:"Premium stakanchalar",nameRu:"Премиум стаканы",imgId:"g8"}]},{minBottles:120,pct:15,gifts:[{name:"Premium stakanchalar",nameRu:"Премиум стаканы",imgId:"g8"},{name:"Termosumka",nameRu:"Термосумка",imgId:"g9"}]}],contacts:[{type:"PHONE",value:"+998 73 220 50 50"},{type:"INSTAGRAM",value:"@purespring.uz"}],certificates:[{type:"Ekologik sertifikat",issuedBy:"Ekologiya qo'mitasi",validUntil:"2027-05-01",docUrl:"https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF6"}],locationAddr:{uz:"Mustaqillik ko'chasi 7, Farg'ona",ru:"ул. Мустакиллик 7, Фергана"},depositPolicy:{uz:"19L botilka uchun 16 000 so'm garov.",ru:"Залог 16 000 сум за 19L бутылку."},comments:[{id:"c7",author:"Zulfiya A.",avatar:"a8",rating:5,text:"Premium sifat, narxga arziydi!",date:"2026-02-05"}]},
  {id:"s6",name:"VodaMaster",desc:"Toshkent yer osti mineral suvi",descRu:"Ташкентская подземная вода",source:"UNDERGROUND",fee:0,rating:4.7,reviews:203,dist:1.0,badge:null,color:"#14b8a6",tags:["Mineral"],regionIds:[1,2],regionName:{uz:"Toshkent shahri",ru:"г. Ташкент"},districtName:{uz:"Mirzo Ulug'bek tumani",ru:"Мирзо-Улугбекский р-н"},coords:[41.3201,69.3512],description:{uz:"VodaMaster Toshkentning yer osti mineral suvini zamonaviy uskunalar orqali yetkazib beradi.",ru:"VodaMaster доставляет подземную минеральную воду Ташкента."},products:[{name:"19L",price:10000,dep:13000,vol:19},{name:"20L",price:11000,dep:14000,vol:20}],discountRules:[{minBottles:50,pct:5,gifts:[]},{minBottles:100,pct:10,gifts:[{name:"Stakan to'plami",nameRu:"Набор стаканов",imgId:"g10"}]}],contacts:[{type:"PHONE",value:"+998 71 310 60 60"},{type:"TELEGRAM",value:"@vodamaster_uz"}],certificates:[{type:"ISO 9001",issuedBy:"UzStandard",validUntil:"2027-06-01",docUrl:"https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF7"}],locationAddr:{uz:"Universitet ko'chasi 4, Mirzo Ulug'bek",ru:"ул. Университетская 4, Мирзо-Улугбек"},depositPolicy:{uz:"19L botilka uchun 13 000 so'm garov.",ru:"Залог 13 000 сум за 19L бутылку."},comments:[{id:"c9",author:"Timur D.",avatar:"a10",rating:5,text:"Eng yaxshi narx-sifat nisbati!",date:"2026-02-07"}]},
];

const MOCK_SUBS=[{id:"sub1",sellerId:"s1",sellerName:"AquaPure",sellerColor:"#0ea5e9",status:"ACTIVE",label:"Uy uchun",bottleBalance:{purchased:40,delivered:35},depositAccount:{given:3,returned:1,lost:0,perBottle:15000,totalPaid:45000}},{id:"sub2",sellerId:"s2",sellerName:"CrystalFlow",sellerColor:"#6366f1",status:"ACTIVE",label:"Ofis",bottleBalance:{purchased:20,delivered:20},depositAccount:{given:2,returned:2,lost:0,perBottle:12000,totalPaid:24000}},{id:"sub3",sellerId:"s4",sellerName:"NaturaMix",sellerColor:"#f59e0b",status:"CANCELLED",label:null,bottleBalance:{purchased:10,delivered:10},depositAccount:{given:1,returned:1,lost:0,perBottle:13000,totalPaid:13000}}];
const MOCK_ORDERS=[{id:"o1",sellerName:"AquaPure",sellerColor:"#0ea5e9",status:"DELIVERED",total:24000,fee:0,discount:0,items:[{name:"19L",qty:2,price:12000}],date:"2026-02-10"},{id:"o2",sellerName:"CrystalFlow",sellerColor:"#6366f1",status:"CONFIRMED",total:9500,fee:5000,discount:500,items:[{name:"19L",qty:1,price:9500}],date:"2026-02-11"},{id:"o3",sellerName:"AquaPure",sellerColor:"#0ea5e9",status:"DELIVERED",total:36000,fee:0,discount:2000,items:[{name:"19L",qty:3,price:12000}],date:"2026-02-05"},{id:"o4",sellerName:"NaturaMix",sellerColor:"#f59e0b",status:"CANCELLED",total:10500,fee:3000,discount:0,items:[{name:"19L",qty:1,price:10500}],date:"2026-01-28"}];

// ─── Micro components ──────────────────────────────────────────────────────────
function Stars({rating,size=13}){
  return <span style={{display:"flex",gap:2}}>{[1,2,3,4,5].map(i=><svg key={i} width={size} height={size} viewBox="0 0 12 12" fill={i<=rating?"#f59e0b":"#e2e8f0"}><path d="M6 1l1.39 2.82L10.5 4.27l-2.25 2.19.53 3.09L6 7.77 3.22 9.55l.53-3.09L1.5 4.27l3.11-.45z"/></svg>)}</span>;
}
function SubBadge({status,t}){
  const m={ACTIVE:{l:t.subActive,bg:"#dcfce7",c:"#16a34a"},CANCELLATION_REQUESTED:{l:t.subPending,bg:"#fef9c3",c:"#ca8a04"},CANCELLED:{l:t.subCancelled,bg:"#fee2e2",c:"#dc2626"},SELLER_APPROVED:{l:t.subActive,bg:"#dcfce7",c:"#16a34a"},SELLER_REJECTED:{l:t.subRejected,bg:"#fee2e2",c:"#dc2626"}};
  const s=m[status]||m.CANCELLED;
  return <span style={{background:s.bg,color:s.c,fontSize:11,fontWeight:700,padding:"3px 9px",borderRadius:6}}>{s.l}</span>;
}
function OrdBadge({status,t}){
  const m={PENDING:{l:t.orderPending,bg:"#fef9c3",c:"#ca8a04"},CONFIRMED:{l:t.orderConfirmed,bg:"#dbeafe",c:"#2563eb"},DELIVERED:{l:t.orderDelivered,bg:"#dcfce7",c:"#16a34a"},CANCELLED:{l:t.orderCancelled,bg:"#fee2e2",c:"#dc2626"}};
  const s=m[status]||m.PENDING;
  return <span style={{background:s.bg,color:s.c,fontSize:11,fontWeight:700,padding:"3px 9px",borderRadius:6}}>{s.l}</span>;
}

// ─── PDF Viewer ───────────────────────────────────────────────────────────────
function PdfModal({url,title,onClose}){
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.7)",zIndex:900,display:"flex",alignItems:"flex-end",justifyContent:"center",animation:"bgFadeIn .2s ease"}} onClick={onClose}>
      <div style={{width:"100%",maxWidth:430,height:"82vh",background:"white",borderRadius:"20px 20px 0 0",display:"flex",flexDirection:"column",animation:"sheetUp .35s ease both"}} onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 18px",borderBottom:"1px solid #e8ecf2",flexShrink:0}}>
          <span style={{fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:700}}>{title}</span>
          <button style={{border:"none",background:"#f1f5f9",borderRadius:8,width:32,height:32,cursor:"pointer",fontSize:14,color:"#64748b"}} onClick={onClose}>✕</button>
        </div>
        <div style={{flex:1,overflow:"hidden",borderRadius:"0 0 20px 20px"}}>
          <iframe src={`https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`} width="100%" height="100%" style={{border:"none"}} title={title}/>
        </div>
      </div>
    </div>
  );
}

// ─── Phone Input ──────────────────────────────────────────────────────────────
function PhoneInput({value,onChange,placeholder,hasError}){
  function handleChange(e){
    let digits=e.target.value.replace(/\D/g,"");
    if(!digits.startsWith("998")) digits="998"+digits.replace(/^998/,"");
    onChange(applyPhoneMask(digits));
  }
  return <input className={`wiz-input${hasError?" wiz-err-inp":""}`} placeholder={placeholder} value={value} onChange={handleChange} type="tel" inputMode="numeric"/>;
}

// ─── Region Onboarding ────────────────────────────────────────────────────────
function RegionOnboarding({lang,setLang,onComplete}){
  const [sel,setSel]=useState(null);const [q,setQ]=useState("");const t=T[lang];
  const list=REGIONS.filter(r=>r.nameUz.toLowerCase().includes(q.toLowerCase())||r.nameRu.toLowerCase().includes(q.toLowerCase()));
  return(
    <div className="onboard-overlay">
      <div className="onboard-sheet">
        <div className="onboard-top"><div className="lang-toggle">{["uz","ru"].map(l=><button key={l} className={`lang-btn${lang===l?" active":""}`} onClick={()=>setLang(l)}>{l.toUpperCase()}</button>)}</div></div>
        <div className="onboard-hero"><div className="onboard-drop">💧</div><h1 className="onboard-title">{t.welcome}</h1><p className="onboard-sub">{t.welcomeSub}</p></div>
        <div className="onboard-sw"><span className="osi">🔍</span><input className="onboard-search" placeholder={t.selectRegion+"..."} value={q} onChange={e=>setQ(e.target.value)}/></div>
        <div className="region-grid">{list.map((r,i)=><button key={r.id} className={`region-tile${sel?.id===r.id?" selected":""}`} onClick={()=>setSel(r)} style={{animationDelay:`${i*25}ms`}}><span className="ri">{r.icon}</span><span className="rn">{lang==="uz"?r.nameUz:r.nameRu}</span>{sel?.id===r.id&&<span className="rc">✓</span>}</button>)}</div>
        <div className="onboard-footer"><button className={`btn-cta${sel?" ready":""}`} disabled={!sel} onClick={()=>sel&&onComplete(sel)}>{sel?`${t.continue} →`:t.selectRegion}</button></div>
      </div>
    </div>
  );
}

// ─── Yandex Map Picker (for wizard step 3) ────────────────────────────────────
function YMapPicker({lang,onSelect,existingCoords}){
  const mapDiv=useRef(null);const mapObj=useRef(null);const pin=useRef(null);
  const [ready,setReady]=useState(false);const [addr,setAddr]=useState("");const [locating,setLocating]=useState(false);const [sq,setSq]=useState("");
  const t=T[lang];
  useEffect(()=>{
    function init(){
      if(!mapDiv.current||mapObj.current)return;
      const c=existingCoords||[41.2995,69.2401];
      const map=new window.ymaps.Map(mapDiv.current,{center:c,zoom:15,controls:["zoomControl"]},{suppressMapOpenBlock:true});
      mapObj.current=map;
      pin.current=new window.ymaps.Placemark(c,{},{preset:"islands#blueDotIcon",draggable:true,iconColor:"#0ea5e9"});
      map.geoObjects.add(pin.current);
      geocode(c);
      pin.current.events.add("dragend",()=>geocode(pin.current.geometry.getCoordinates()));
      map.events.add("click",e=>{const cc=e.get("coords");pin.current.geometry.setCoordinates(cc);geocode(cc);});
      setReady(true);
    }
    function geocode(c){window.ymaps.geocode(c,{results:1}).then(res=>{const f=res.geoObjects.get(0);if(f){const a=f.getAddressLine();setAddr(a);onSelect({coords:c,address:a});}});}
    if(window.ymaps){window.ymaps.ready(init);return;}
    if(document.querySelector('script[data-ym="picker"]')){if(window.ymaps)window.ymaps.ready(init);return;}
    const s=document.createElement("script");s.src=`https://api-maps.yandex.ru/2.1/?apikey=${API_KEY}&lang=${lang==="ru"?"ru_RU":"uz_UZ"}`;s.dataset.ym="picker";s.async=true;s.onload=()=>window.ymaps.ready(init);document.head.appendChild(s);
  },[]);
  function search(){if(!sq.trim()||!window.ymaps||!mapObj.current)return;window.ymaps.geocode(sq,{results:1}).then(res=>{const f=res.geoObjects.get(0);if(f){const c=f.geometry.getCoordinates();mapObj.current.setCenter(c,16);pin.current.geometry.setCoordinates(c);window.ymaps.geocode(c,{results:1}).then(r2=>{const f2=r2.geoObjects.get(0);if(f2){const a=f2.getAddressLine();setAddr(a);onSelect({coords:c,address:a});}});}});}
  function myLoc(){setLocating(true);navigator.geolocation.getCurrentPosition(pos=>{const c=[pos.coords.latitude,pos.coords.longitude];if(mapObj.current){mapObj.current.setCenter(c,16);pin.current.geometry.setCoordinates(c);window.ymaps.geocode(c,{results:1}).then(r=>{const f=r.geoObjects.get(0);if(f){const a=f.getAddressLine();setAddr(a);onSelect({coords:c,address:a})}});}setLocating(false);},()=>setLocating(false));}
  return(
    <div style={{display:"flex",flexDirection:"column",gap:10}}>
      <div style={{display:"flex",gap:8}}><input className="wiz-input" style={{flex:1}} placeholder={t.searchAddress} value={sq} onChange={e=>setSq(e.target.value)} onKeyDown={e=>e.key==="Enter"&&search()}/><button className="btn-ghost" style={{padding:"10px 14px",flexShrink:0}} onClick={search}>🔍</button></div>
      <div ref={mapDiv} style={{width:"100%",height:220,borderRadius:14,overflow:"hidden",border:"1.5px solid #e8ecf2",background:"#eef2f7",position:"relative"}}>{!ready&&<div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",color:"#94a3b8",fontSize:13,flexDirection:"column",gap:6}}><span style={{fontSize:32}}>🗺️</span>Yuklanmoqda...</div>}</div>
      <button className="btn-ghost" style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8}} onClick={myLoc} disabled={locating}>{locating?"⏳":"📍"} {t.useLocation}</button>
      {addr&&<div style={{background:"#f0fdf4",border:"1.5px solid #bbf7d0",borderRadius:11,padding:"10px 14px",display:"flex",gap:8}}><span>✅</span><div><div style={{fontSize:11,fontWeight:700,color:"#16a34a",marginBottom:2}}>{t.addressConfirmed}</div><div style={{fontSize:13}}>{addr}</div></div></div>}
    </div>
  );
}

// ─── Map Screen ───────────────────────────────────────────────────────────────
function MapScreen({lang,t,onOpenSeller}){
  const mapDiv=useRef(null);const mapObj=useRef(null);
  const [ready,setReady]=useState(false);const [sel,setSel]=useState(null);const [locGranted,setLocGranted]=useState(false);
  function loadMap(center,zoom){
    function init(){
      if(!mapDiv.current||mapObj.current)return;
      const map=new window.ymaps.Map(mapDiv.current,{center:center||[41.2995,69.2401],zoom:zoom||6,controls:["zoomControl","geolocationControl"]},{suppressMapOpenBlock:true});
      mapObj.current=map;
      SELLERS.forEach(s=>{
        const pm=new window.ymaps.Placemark(s.coords,{balloonContent:`<b>${s.name}</b><br>${s.districtName[lang]}`},{preset:"islands#circleDotIcon",iconColor:s.color});
        pm.events.add("click",()=>{setSel(s);map.setCenter(s.coords,14);});
        map.geoObjects.add(pm);
      });
      if(center){const um=new window.ymaps.Placemark(center,{iconContent:"📍"},{preset:"islands#redCircleDotIconWithCaption",iconColor:"#ef4444"});map.geoObjects.add(um);}
      setReady(true);
    }
    if(window.ymaps){window.ymaps.ready(init);return;}
    if(document.querySelector('script[data-ym="fullmap"]')){return;}
    const s=document.createElement("script");s.src=`https://api-maps.yandex.ru/2.1/?apikey=${API_KEY}&lang=${lang==="ru"?"ru_RU":"uz_UZ"}`;s.dataset.ym="fullmap";s.async=true;s.onload=()=>window.ymaps.ready(init);document.head.appendChild(s);
  }
  function askLoc(){navigator.geolocation.getCurrentPosition(pos=>{const c=[pos.coords.latitude,pos.coords.longitude];setLocGranted(true);if(mapObj.current){mapObj.current.setCenter(c,12);}else{loadMap(c,12);}},()=>{loadMap(null,6);});}
  useEffect(()=>{loadMap(null,6);},[]);
  const src=sel?SRC[sel.source]:null;
  return(
    <div style={{position:"relative",height:"calc(100vh - 68px)",display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 16px",background:"white",borderBottom:"1.5px solid #e8ecf2",flexShrink:0}}>
        <h2 style={{fontFamily:"'Syne',sans-serif",fontSize:17,fontWeight:800}}>🗺️ {t.mapTitle}</h2>
        <button style={{border:"none",background:locGranted?"#f0fdf4":"#f0f9ff",color:locGranted?"#16a34a":"#0ea5e9",fontSize:12,fontWeight:600,fontFamily:"'DM Sans',sans-serif",padding:"6px 12px",borderRadius:20,cursor:"pointer"}} onClick={askLoc}>
          📍 {locGranted?t.nearYou:t.allowLocation}
        </button>
      </div>
      <div ref={mapDiv} style={{flex:1,background:"#e8f4fd",position:"relative"}}>
        {!ready&&(
          <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:14,background:"linear-gradient(160deg,#e0f2fe,#f0fdf4)",zIndex:10}}>
            <div style={{fontSize:60,animation:"mapPulse 1.5s ease infinite"}}>🗺️</div>
            <div style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:800,color:"#1a1a2e"}}>{t.mapTitle}</div>
            <div style={{fontSize:13,color:"#64748b",textAlign:"center",padding:"0 20px"}}>{t.locationHint}</div>
            <button className="btn-main" style={{background:"#0ea5e9",padding:"12px 28px",borderRadius:14,fontSize:14,maxWidth:200}} onClick={askLoc}>📍 {t.allowLocation}</button>
          </div>
        )}
      </div>
      {ready&&!sel&&(
        <div style={{position:"absolute",top:70,left:16,background:"rgba(255,255,255,.95)",border:"1.5px solid #e8ecf2",borderRadius:20,padding:"5px 12px",fontSize:12,fontWeight:700,boxShadow:"0 2px 8px rgba(0,0,0,.1)",zIndex:10}}>
          {SELLERS.length} {t.sellers}
        </div>
      )}
      {sel&&(
        <div style={{position:"absolute",bottom:0,left:0,right:0,background:"white",borderRadius:"20px 20px 0 0",padding:"16px 16px 28px",boxShadow:"0 -4px 24px rgba(0,0,0,.12)",zIndex:20,animation:"sheetUp .3s ease both"}}>
          <button style={{position:"absolute",top:14,right:14,border:"none",background:"#f1f5f9",borderRadius:8,width:28,height:28,cursor:"pointer",fontSize:12,color:"#64748b"}} onClick={()=>setSel(null)}>✕</button>
          <div style={{display:"flex",gap:12,alignItems:"center"}}>
            <img src={IMG.logo(sel.id)} alt={sel.name} style={{width:52,height:52,borderRadius:14,objectFit:"cover",border:`2px solid ${sel.color}30`}} onError={e=>e.target.style.display="none"}/>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontFamily:"'Syne',sans-serif",fontSize:16,fontWeight:700}}>{sel.name}</div>
              <div style={{fontSize:12,color:"#64748b",marginTop:2}}>📍 {lang==="uz"?sel.districtName.uz:sel.districtName.ru}</div>
              <div style={{display:"flex",alignItems:"center",gap:6,marginTop:4}}><Stars rating={Math.round(sel.rating)} size={12}/><span style={{fontSize:12,fontWeight:700}}>{sel.rating}</span><span style={{fontSize:11,color:"#94a3b8"}}>({sel.reviews})</span></div>
            </div>
            <div style={{textAlign:"right"}}>
              <div style={{fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:700,color:sel.color}}>{fmtP(sel.products[0].price)}</div>
              <div style={{fontSize:10,color:"#94a3b8"}}>{t.perBottle}</div>
              <div style={{fontSize:11,color:sel.fee===0?"#10b981":"#64748b",marginTop:2,fontWeight:600}}>{sel.fee===0?t.free:`+${fmtP(sel.fee)}`}</div>
            </div>
          </div>
          <div style={{display:"flex",gap:8,margin:"10px 0"}}><span className="source-chip" style={{background:`${sel.color}15`,color:sel.color}}>{src.icon} {src[lang]}</span><span style={{fontSize:11,color:"#94a3b8",padding:"3px 0"}}>{sel.dist} {t.kmAway}</span></div>
          <button className="btn-main" style={{background:sel.color,width:"100%",fontSize:14}} onClick={()=>{onOpenSeller(sel);setSel(null);}}>👁 {t.openSeller} — {sel.name}</button>
        </div>
      )}
      {ready&&!sel&&(
        <div style={{position:"absolute",bottom:0,left:0,right:0,background:"white",borderTop:"1px solid #e8ecf2",padding:"10px 16px 14px",display:"flex",gap:8,overflowX:"auto",zIndex:10,scrollbarWidth:"none"}}>
          {SELLERS.map(s=>(
            <button key={s.id} onClick={()=>{setSel(s);if(mapObj.current)mapObj.current.setCenter(s.coords,13);}} style={{border:`1.5px solid ${s.color}40`,background:"white",borderRadius:13,padding:"8px 10px",display:"flex",alignItems:"center",gap:8,cursor:"pointer",whiteSpace:"nowrap",flexShrink:0,minWidth:130,transition:"border-color .15s"}}>
              <img src={IMG.logo(s.id)} alt={s.name} style={{width:32,height:32,borderRadius:8,objectFit:"cover"}} onError={e=>e.target.style.display="none"}/>
              <div style={{flex:1,minWidth:0}}><div style={{fontSize:12,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{s.name}</div><div style={{fontSize:10,color:"#94a3b8"}}>{s.dist}km</div></div>
              <div style={{width:8,height:8,borderRadius:"50%",background:s.color,flexShrink:0}}/>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Subscribe Page (full page, 4 steps) ─────────────────────────────────────
function SubscribePage({seller,lang,onBack,onSuccess}){
  const t=T[lang];
  const [step,setStep]=useState(1);
  const [contractAgreed,setContractAgreed]=useState(false);
  const [contractErr,setContractErr]=useState(false);
  const [form,setForm]=useState({name:"",phone:"",address:"",coords:null});
  const [plan,setPlan]=useState(null);
  const [errors,setErrors]=useState({});
  const [done,setDone]=useState(false);
  const [pdfUrl,setPdfUrl]=useState(null);
  const CONTRACT_URL="https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF8";
  const mp=seller.products[0];
  const plans=[{bottles:20,pct:0,gifts:[],tag:null},...seller.discountRules.map((r,i)=>({bottles:r.minBottles,pct:r.pct,gifts:r.gifts,tag:r.minBottles===100?t.mostPopular:i===seller.discountRules.length-1?t.recommended:null}))];

  function goNext(){
    if(step===1){if(!contractAgreed){setContractErr(true);return;}}
    if(step===2){
      const e={};
      if(!form.name.trim())e.name=t.nameRequired;
      if(!form.phone.trim())e.phone=t.phoneRequired;
      else if(form.phone.replace(/\D/g,"").length<12)e.phone=t.phoneInvalid;
      if(Object.keys(e).length){setErrors(e);return;}
    }
    if(step===3&&!form.address){setErrors({address:t.addressRequired});return;}
    if(step<4){setStep(s=>s+1);setErrors({});}
    else if(plan)setDone(true);
  }

  const stepLabels=[t.step1,t.step2,t.step3,t.step4];

  if(done)return(
    <div className="sub-page">
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:18,padding:"60px 24px 40px",minHeight:"70vh"}}>
        <div style={{fontSize:70,animation:"bounce 1.4s ease infinite"}}>🎉</div>
        <h2 style={{fontFamily:"'Syne',sans-serif",fontSize:24,fontWeight:800,textAlign:"center"}}>{t.successTitle}</h2>
        <p style={{fontSize:14,color:"#64748b",textAlign:"center",lineHeight:1.7}}>{t.successMsg}</p>
        {plan&&(
          <div style={{background:`${seller.color}10`,border:`1.5px solid ${seller.color}30`,borderRadius:16,padding:"16px 20px",width:"100%"}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:6,fontSize:13}}><span style={{color:"#64748b"}}>{t.selectPlan}</span><span style={{fontWeight:700,color:seller.color}}>{plan.bottles} {t.bottlesCount}</span></div>
            {plan.pct>0&&<div style={{display:"flex",justifyContent:"space-between",marginBottom:6,fontSize:13}}><span style={{color:"#64748b"}}>{t.discountLabel}</span><span style={{fontWeight:700,color:"#10b981"}}>-{plan.pct}%</span></div>}
            <div style={{display:"flex",justifyContent:"space-between",fontSize:15,borderTop:"1px solid #e8ecf2",paddingTop:8,marginTop:4}}><span style={{color:"#64748b"}}>{t.totalCost}</span><span style={{fontFamily:"'Syne',sans-serif",fontWeight:800,color:seller.color}}>{fmtP(Math.round(plan.bottles*mp.price*(1-plan.pct/100)))}</span></div>
          </div>
        )}
        <button className="btn-main" style={{background:seller.color,width:"100%",fontSize:15,padding:14}} onClick={onSuccess}>{t.backHome}</button>
      </div>
    </div>
  );

  return(
    <div className="sub-page">
      {pdfUrl&&<PdfModal url={pdfUrl} title={t.contractTitle} onClose={()=>setPdfUrl(null)}/>}
      {/* Header */}
      <div style={{display:"flex",alignItems:"center",gap:12,padding:"14px 16px",background:"white",borderBottom:`1.5px solid ${seller.color}30`,flexShrink:0}}>
        <button className="back-btn" style={{position:"static",boxShadow:"none",background:"#f5f7fa"}} onClick={onBack}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M13 4L7 10l6 6"/></svg>
        </button>
        <div style={{flex:1,textAlign:"center"}}>
          <div style={{fontFamily:"'Syne',sans-serif",fontSize:16,fontWeight:700}}>{t.wizTitle}</div>
          <div style={{fontSize:12,color:"#94a3b8",marginTop:2}}>{seller.name}</div>
        </div>
        <img src={IMG.logo(seller.id)} alt={seller.name} style={{width:34,height:34,borderRadius:9,objectFit:"cover",border:`2px solid ${seller.color}30`}} onError={e=>e.target.style.display="none"}/>
      </div>
      {/* Progress stepper */}
      <div style={{display:"flex",alignItems:"center",padding:"16px 24px 6px",gap:0}}>
        {[1,2,3,4].map((i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",flex:1}}>
            <div style={{width:28,height:28,borderRadius:"50%",background:i<=step?seller.color:"#e2e8f0",color:i<=step?"white":"#94a3b8",fontSize:12,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",border:`2px solid ${i<=step?seller.color:"#e2e8f0"}`,transition:"all .3s",flexShrink:0}}>
              {i<step?"✓":i}
            </div>
            {i<4&&<div style={{flex:1,height:2,background:i<step?seller.color:"#e2e8f0",transition:"background .4s"}}/>}
          </div>
        ))}
      </div>
      <div style={{textAlign:"center",fontSize:12,color:"#94a3b8",paddingBottom:8}}>{stepLabels[step-1]}</div>
      {/* Body */}
      <div style={{flex:1,overflowY:"auto",padding:"0 20px 20px"}}>

        {/* STEP 1: Contract */}
        {step===1&&(
          <div style={{display:"flex",flexDirection:"column",gap:16,paddingTop:16}}>
            <div style={{width:52,height:52,borderRadius:15,background:`${seller.color}15`,color:seller.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,margin:"0 auto"}}>📄</div>
            <h3 style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:700,textAlign:"center"}}>{t.contractTitle}</h3>
            <p style={{fontSize:13,color:"#64748b",textAlign:"center"}}>{t.readContract}</p>
            <div style={{position:"relative",border:`2px dashed ${seller.color}50`,borderRadius:14,overflow:"hidden",height:160,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",transition:"border-color .2s",background:`${seller.color}06`}} onClick={()=>setPdfUrl(CONTRACT_URL)}>
              <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6,zIndex:1}}>
                <div style={{fontSize:44}}>📄</div>
                <div style={{fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:700}}>{t.contractTitle}</div>
                <div style={{fontSize:12,color:"#64748b"}}>{seller.name} × {lang==="uz"?"Xaridor":"Покупатель"}</div>
                <div style={{fontSize:11,color:seller.color,fontWeight:600,marginTop:4}}>{lang==="uz"?"📖 Ko'rish uchun bosing":"📖 Нажмите для просмотра"}</div>
              </div>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:12,padding:14,border:`1.5px solid ${contractErr?"#ef4444":contractAgreed?seller.color:"#e8ecf2"}`,borderRadius:13,cursor:"pointer",background:contractAgreed?`${seller.color}08`:"white",transition:"all .2s"}} onClick={()=>{setContractAgreed(a=>!a);setContractErr(false);}}>
              <div style={{width:22,height:22,border:`2px solid ${contractAgreed?seller.color:"#e2e8f0"}`,borderRadius:6,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,background:contractAgreed?seller.color:"transparent",transition:"all .2s"}}>
                {contractAgreed&&<span style={{color:"white",fontSize:12,fontWeight:800,lineHeight:1}}>✓</span>}
              </div>
              <span style={{fontSize:13,color:contractErr?"#ef4444":"#1a1a2e"}}>{t.contractAgree}</span>
            </div>
            {contractErr&&<span style={{fontSize:12,color:"#ef4444",fontWeight:500,textAlign:"center"}}>{t.contractRequired}</span>}
          </div>
        )}

        {/* STEP 2: Personal info */}
        {step===2&&(
          <div style={{display:"flex",flexDirection:"column",gap:16,paddingTop:16}}>
            <div style={{width:52,height:52,borderRadius:15,background:`${seller.color}15`,color:seller.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,margin:"0 auto"}}>👤</div>
            <h3 style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:700,textAlign:"center"}}>{t.step2}</h3>
            <div style={{display:"flex",flexDirection:"column",gap:6}}>
              <label style={{fontSize:13,fontWeight:600,color:"#64748b"}}>{t.fullName}</label>
              <input className={`wiz-input${errors.name?" wiz-err-inp":""}`} placeholder="Alisher Karimov" value={form.name} onChange={e=>{setForm(f=>({...f,name:e.target.value}));setErrors(x=>({...x,name:""}));}}/>
              {errors.name&&<span style={{fontSize:12,color:"#ef4444",fontWeight:500}}>{errors.name}</span>}
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:6}}>
              <label style={{fontSize:13,fontWeight:600,color:"#64748b"}}>{t.phone}</label>
              <PhoneInput value={form.phone} onChange={v=>{setForm(f=>({...f,phone:v}));setErrors(x=>({...x,phone:""}));}} placeholder={t.phonePlaceholder} hasError={!!errors.phone}/>
              {errors.phone&&<span style={{fontSize:12,color:"#ef4444",fontWeight:500}}>{errors.phone}</span>}
            </div>
          </div>
        )}

        {/* STEP 3: Address */}
        {step===3&&(
          <div style={{display:"flex",flexDirection:"column",gap:16,paddingTop:16}}>
            <div style={{width:52,height:52,borderRadius:15,background:`${seller.color}15`,color:seller.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,margin:"0 auto"}}>📍</div>
            <h3 style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:700,textAlign:"center"}}>{t.step3}</h3>
            <YMapPicker lang={lang} existingCoords={form.coords} onSelect={({coords,address})=>{setForm(f=>({...f,address,coords}));setErrors(x=>({...x,address:""}));}}/>
            {errors.address&&<span style={{fontSize:12,color:"#ef4444",fontWeight:500}}>{errors.address}</span>}
          </div>
        )}

        {/* STEP 4: Plan */}
        {step===4&&(
          <div style={{display:"flex",flexDirection:"column",gap:14,paddingTop:16}}>
            <div style={{width:52,height:52,borderRadius:15,background:`${seller.color}15`,color:seller.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,margin:"0 auto"}}>🧾</div>
            <h3 style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:700,textAlign:"center"}}>{t.step4}</h3>
            <div style={{borderRadius:14,overflow:"hidden",height:100,position:"relative",border:`1.5px solid ${seller.color}20`}}>
              <img src={IMG.water(seller.id)} alt={seller.name} style={{width:"100%",height:"100%",objectFit:"cover"}} onError={e=>e.target.style.display="none"}/>
              <div style={{position:"absolute",inset:0,background:`linear-gradient(to right,${seller.color}ee,${seller.color}88)`,display:"flex",flexDirection:"column",justifyContent:"center",padding:"14px 16px"}}>
                <div style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:800,color:"white"}}>{seller.name}</div>
                <div style={{fontSize:12,color:"rgba(255,255,255,.85)",marginTop:2}}>{mp.name} · {fmtP(mp.price)} {t.perBottle}</div>
              </div>
            </div>
            {plans.map(pl=>{
              const unit=Math.round(mp.price*(1-pl.pct/100));
              const tot=unit*pl.bottles;
              const isSel=plan?.bottles===pl.bottles;
              return(
                <button key={pl.bottles} style={{width:"100%",background:"white",border:`2px solid ${isSel?seller.color:"#e8ecf2"}`,borderRadius:14,padding:14,cursor:"pointer",textAlign:"left",transition:"all .2s",position:"relative",boxShadow:isSel?`0 0 0 2px ${seller.color}30`:"none",background:isSel?`${seller.color}06`:"white"}} onClick={()=>setPlan(pl)}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                    <div>
                      <div style={{display:"flex",alignItems:"center",gap:6}}>
                        <span style={{fontFamily:"'Syne',sans-serif",fontSize:16,fontWeight:700}}>{pl.bottles} {t.bottlesCount}</span>
                        {pl.tag&&<span style={{fontSize:10,fontWeight:700,padding:"2px 7px",borderRadius:5,background:`${seller.color}20`,color:seller.color}}>{pl.tag}</span>}
                      </div>
                      {pl.pct>0&&<span style={{fontSize:12,fontWeight:600,color:seller.color,display:"block",marginTop:2}}>-{pl.pct}% {t.discountLabel}</span>}
                    </div>
                    <div style={{textAlign:"right"}}>
                      <div style={{fontFamily:"'Syne',sans-serif",fontSize:16,fontWeight:800,color:isSel?seller.color:"#1a1a2e"}}>{fmtP(tot)}</div>
                      {pl.pct>0&&<div style={{fontSize:11,color:"#94a3b8",textDecoration:"line-through"}}>{fmtP(mp.price*pl.bottles)}</div>}
                    </div>
                  </div>
                  {pl.gifts.length>0&&(
                    <div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:10,paddingTop:10,borderTop:"1px solid #f1f5f9",alignItems:"center"}}>
                      <span style={{fontSize:11,color:"#16a34a",fontWeight:700}}>🎁 {t.youGet}:</span>
                      {pl.gifts.map(g=>(
                        <div key={g.name} style={{display:"flex",alignItems:"center",gap:6}}>
                          <img src={IMG.gift(g.imgId)} alt={g.name} style={{width:28,height:28,borderRadius:7,objectFit:"cover",border:"1px solid #e2e8f0"}} onError={e=>e.target.style.display="none"}/>
                          <span style={{fontSize:11,background:"#dcfce7",color:"#16a34a",padding:"3px 8px",borderRadius:7,fontWeight:600}}>{lang==="ru"?g.nameRu:g.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {isSel&&<div style={{position:"absolute",top:12,right:14,color:seller.color,fontSize:16,fontWeight:800}}>✓</div>}
                </button>
              );
            })}
          </div>
        )}
      </div>
      {/* Footer */}
      <div style={{padding:"14px 16px",borderTop:"1.5px solid #e8ecf2",background:"white",flexShrink:0}}>
        <button className="btn-main" style={{background:step===4&&!plan?"#cbd5e1":seller.color,width:"100%",fontSize:15,padding:14,cursor:step===4&&!plan?"not-allowed":"pointer"}} disabled={step===4&&!plan} onClick={goNext}>
          {step===4?t.finish:`${t.next} →`}
        </button>
      </div>
    </div>
  );
}

// ─── Seller Detail ────────────────────────────────────────────────────────────
function SellerDetail({seller,lang,t,onBack,onSubscribe}){
  const [tab,setTab]=useState("about");
  const [commentText,setCommentText]=useState("");
  const [commentRating,setCommentRating]=useState(5);
  const [comments,setComments]=useState(seller.comments||[]);
  const [pdfUrl,setPdfUrl]=useState(null);
  const src=SRC[seller.source];

  function submitComment(){
    if(!commentText.trim())return;
    setComments(prev=>[{id:"c_"+Date.now(),author:lang==="uz"?"Siz":"Вы",avatar:"anew",rating:commentRating,text:commentText,date:new Date().toISOString().split("T")[0]},...prev]);
    setCommentText("");
  }

  return(
    <div className="screen-inner" style={{paddingBottom:90}}>
      {pdfUrl&&<PdfModal url={pdfUrl} title={t.viewCert} onClose={()=>setPdfUrl(null)}/>}
      {/* Hero */}
      <div style={{padding:"56px 20px 0",textAlign:"center",position:"relative",background:`linear-gradient(160deg,${seller.color}20,${seller.color}05)`}}>
        <div style={{position:"absolute",top:0,left:0,right:0,height:120,overflow:"hidden"}}>
          <img src={IMG.water(seller.id)} alt="" style={{width:"100%",height:"100%",objectFit:"cover",opacity:.25}} onError={e=>e.target.style.display="none"}/>
        </div>
        <button className="back-btn" onClick={onBack}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M13 4L7 10l6 6"/></svg>
        </button>
        <div style={{position:"relative",zIndex:1,display:"flex",flexDirection:"column",alignItems:"center"}}>
          <div style={{position:"relative",display:"inline-block",marginBottom:12}}>
            <img src={IMG.logo(seller.id)} alt={seller.name} style={{width:80,height:80,borderRadius:22,border:`3px solid ${seller.color}50`,objectFit:"cover",background:`${seller.color}20`}} onError={e=>{e.target.onerror=null;e.target.src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Crect width='80' height='80' fill='%23f0f9ff'/%3E%3Ctext x='40' y='50' text-anchor='middle' font-size='32'%3E💧%3C/text%3E%3C/svg%3E";}}/>
            {seller.badge&&<div style={{position:"absolute",top:-6,right:-6,background:seller.color,color:"white",fontSize:10,fontWeight:800,fontFamily:"'Syne',sans-serif",letterSpacing:.8,padding:"3px 8px",borderRadius:6}}>{seller.badge}</div>}
          </div>
          <h1 style={{fontFamily:"'Syne',sans-serif",fontSize:26,fontWeight:800,letterSpacing:"-.5px",marginBottom:10}}>{seller.name}</h1>
          <div style={{display:"flex",justifyContent:"center",gap:7,flexWrap:"wrap",marginBottom:14}}>
            <span className="source-chip" style={{background:`${seller.color}15`,color:seller.color}}>{src.icon} {src[lang]}</span>
            <span style={{fontSize:11,color:"#64748b",background:"#f1f5f9",padding:"4px 10px",borderRadius:7,border:"1px solid #e2e8f0"}}>📍 {lang==="uz"?seller.regionName.uz:seller.regionName.ru} · {lang==="uz"?seller.districtName.uz:seller.districtName.ru}</span>
          </div>
          <div style={{display:"flex",alignItems:"center",background:"white",margin:"0 16px 0",borderRadius:14,border:"1.5px solid #e8ecf2",overflow:"hidden",width:"100%",maxWidth:380}}>
            {[{v:`⭐ ${seller.rating}`,l:`${seller.reviews} ${t.reviews}`},{v:seller.fee===0?t.free:fmtP(seller.fee),l:t.delivery,c:seller.fee===0?"#10b981":undefined},{v:`📍 ${seller.dist}km`,l:t.nearby}].map((s,i)=>(
              <div key={i} style={{flex:1,padding:"13px 8px",textAlign:"center",borderRight:i<2?"1px solid #e8ecf2":undefined}}>
                <span style={{display:"block",fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:700,color:s.c}}>{s.v}</span>
                <span style={{display:"block",fontSize:10,color:"#94a3b8",marginTop:2}}>{s.l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Tabs */}
      <div style={{display:"flex",borderBottom:"1.5px solid #e8ecf2",background:"white",marginTop:16,position:"sticky",top:0,zIndex:40}}>
        {["about","products","contacts","comments"].map(tb=>(
          <button key={tb} style={{flex:1,border:"none",background:"transparent",padding:"12px 4px",fontSize:11.5,fontWeight:600,fontFamily:"'DM Sans',sans-serif",color:tab===tb?seller.color:"#94a3b8",cursor:"pointer",borderBottom:`2.5px solid ${tab===tb?seller.color:"transparent"}`,marginBottom:-1.5,transition:"color .15s"}} onClick={()=>setTab(tb)}>
            {tb==="about"?(lang==="uz"?"Haqida":"О нас"):tb==="products"?(lang==="uz"?"Narxlar":"Цены"):tb==="contacts"?(lang==="uz"?"Kontakt":"Контакт"):(lang==="uz"?"Sharh":"Отзывы")}
          </button>
        ))}
      </div>
      <div style={{padding:"16px 16px 4px"}}>
        {/* ABOUT */}
        {tab==="about"&&(
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <div style={{background:"white",border:"1.5px solid #e8ecf2",borderRadius:13,padding:14}}><p style={{fontSize:14,color:"#475569",lineHeight:1.65}}>{lang==="uz"?seller.description.uz:seller.description.ru}</p></div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:10}}>
              {[{icon:src.icon,lbl:t.waterSource,val:src[lang],col:seller.color},{icon:"🚚",lbl:t.delivery,val:seller.fee===0?t.free:fmtP(seller.fee),col:seller.fee===0?"#10b981":"#1a1a2e"},{icon:"⭐",lbl:lang==="uz"?"Reyting":"Рейтинг",val:seller.rating,col:"#f59e0b"},{icon:"📦",lbl:lang==="uz"?"Mahsulotlar":"Продукты",val:`${seller.products.length} ${lang==="uz"?"xil":"вида"}`,col:"#1a1a2e"}].map((d,i)=>(
                <div key={i} style={{background:"white",border:"1.5px solid #e8ecf2",borderRadius:13,padding:13,textAlign:"center"}}>
                  <div style={{fontSize:22,marginBottom:6}}>{d.icon}</div>
                  <div style={{fontSize:11,color:"#94a3b8",fontWeight:500,marginBottom:3}}>{d.lbl}</div>
                  <div style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:700,color:d.col}}>{d.val}</div>
                </div>
              ))}
            </div>
            {seller.depositPolicy&&<div style={{background:"#fefce8",border:"1.5px solid #fde68a",borderRadius:13,padding:13}}><div style={{fontSize:12,fontWeight:700,color:"#92400e",marginBottom:5}}>💰 {t.deposit}</div><p style={{fontSize:13,color:"#78350f",lineHeight:1.55}}>{lang==="uz"?seller.depositPolicy.uz:seller.depositPolicy.ru}</p></div>}
            {seller.certificates?.length>0&&(
              <div>
                <div style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:700,marginBottom:10}}>{t.certificates}</div>
                {seller.certificates.map((c,i)=>(
                  <button key={i} onClick={()=>setPdfUrl(c.docUrl)} style={{width:"100%",display:"flex",alignItems:"center",gap:12,padding:"11px 13px",background:"white",border:"1.5px solid #e8ecf2",borderRadius:12,cursor:"pointer",marginBottom:8,textAlign:"left",transition:"background .15s"}}>
                    <div style={{width:44,height:44,borderRadius:11,background:`${seller.color}12`,display:"flex",alignItems:"center",justifyContent:"center",overflow:"hidden",flexShrink:0}}>
                      <span style={{fontSize:22}}>📜</span>
                    </div>
                    <div style={{flex:1}}><div style={{fontSize:13,fontWeight:700}}>{c.type}</div><div style={{fontSize:12,color:"#94a3b8"}}>{c.issuedBy}</div></div>
                    <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:3}}>
                      <span style={{fontSize:11,color:"#10b981",fontWeight:600}}>✓ {new Date(c.validUntil).getFullYear()}</span>
                      <span style={{fontSize:10,color:seller.color,fontWeight:600}}>📄 PDF</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
            <div>
              <div style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:700,marginBottom:10}}>{t.address}</div>
              <div style={{display:"flex",alignItems:"center",gap:12,padding:"11px 13px",background:"white",border:"1.5px solid #e8ecf2",borderRadius:12}}>
                <span style={{fontSize:20}}>🏭</span>
                <div style={{flex:1,fontSize:13,color:"#475569"}}>{lang==="uz"?seller.locationAddr.uz:seller.locationAddr.ru}</div>
              </div>
            </div>
          </div>
        )}
        {/* PRODUCTS */}
        {tab==="products"&&(
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            <div style={{borderRadius:16,overflow:"hidden",height:150,position:"relative",marginBottom:4}}>
              <img src={IMG.water(seller.id)} alt={seller.name} style={{width:"100%",height:"100%",objectFit:"cover"}} onError={e=>e.target.style.display="none"}/>
              <div style={{position:"absolute",inset:0,background:`linear-gradient(to right,${seller.color}cc,transparent)`,display:"flex",alignItems:"center",padding:16}}>
                <div><div style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:800,color:"white"}}>{seller.name}</div><div style={{fontSize:12,color:"rgba(255,255,255,.8)",marginTop:2}}>{src[lang]}</div></div>
              </div>
            </div>
            {seller.products.map(p=>(
              <div key={p.name} style={{background:"white",border:`1.5px solid ${seller.color}25`,borderRadius:13,padding:14}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:44,height:44,background:`${seller.color}12`,borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>🫙</div>
                    <div><div style={{fontFamily:"'Syne',sans-serif",fontSize:16,fontWeight:700}}>{p.name}</div><div style={{fontSize:12,color:"#94a3b8"}}>{p.vol}L</div></div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontFamily:"'Syne',sans-serif",fontSize:17,fontWeight:700,color:seller.color}}>{fmtP(p.price)}</div>
                    <div style={{fontSize:11,color:"#94a3b8"}}>{t.perBottle}</div>
                  </div>
                </div>
                {p.dep>0&&<div style={{marginTop:10,background:"#fefce8",border:"1px solid #fde68a",borderRadius:9,padding:"7px 11px",fontSize:12,color:"#92400e"}}>🔒 {t.deposit}: {fmtP(p.dep)} — {t.depositNote}</div>}
              </div>
            ))}
            {seller.discountRules.length>0&&(
              <>
                <div style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:700,marginTop:6,marginBottom:4}}>{t.discounts}</div>
                {seller.discountRules.map((r,i)=>(
                  <div key={i} style={{background:"white",border:"1.5px solid #bbf7d0",borderRadius:13,padding:14}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:r.gifts.length?12:0}}>
                      <span style={{fontSize:14,fontWeight:600}}>{r.minBottles}+ {t.bottlesCount}</span>
                      <span style={{background:"#dcfce7",color:"#16a34a",fontSize:13,fontWeight:700,padding:"4px 10px",borderRadius:7}}>-{r.pct}%</span>
                    </div>
                    {r.gifts.length>0&&(
                      <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
                        {r.gifts.map(g=>(
                          <div key={g.name} style={{display:"flex",alignItems:"center",gap:8}}>
                            <img src={IMG.gift(g.imgId)} alt={g.name} style={{width:40,height:40,borderRadius:10,objectFit:"cover",border:"1px solid #e2e8f0"}} onError={e=>e.target.style.display="none"}/>
                            <span style={{fontSize:12,fontWeight:600,color:"#16a34a"}}>{lang==="ru"?g.nameRu:g.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
        )}
        {/* CONTACTS */}
        {tab==="contacts"&&(
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {seller.contacts.map((c,i)=>{
              const icons={PHONE:"📞",TELEGRAM:"✈️",INSTAGRAM:"📸",WEBSITE:"🌐"};
              const labels={PHONE:lang==="uz"?"Telefon":"Телефон",TELEGRAM:"Telegram",INSTAGRAM:"Instagram",WEBSITE:lang==="uz"?"Sayt":"Сайт"};
              return(
                <div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:13,background:"white",border:"1.5px solid #e8ecf2",borderRadius:13}}>
                  <div style={{width:40,height:40,borderRadius:11,background:`${seller.color}12`,color:seller.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>{icons[c.type]||"📋"}</div>
                  <div style={{flex:1}}><div style={{fontSize:11,color:"#94a3b8",fontWeight:600,marginBottom:2}}>{labels[c.type]||c.type}</div><div style={{fontSize:14,fontWeight:600}}>{c.value}</div></div>
                  <button style={{border:"none",background:`${seller.color}12`,color:seller.color,borderRadius:9,padding:"7px 13px",fontSize:12,fontWeight:700,fontFamily:"'DM Sans',sans-serif",cursor:"pointer"}}>{lang==="uz"?"Bog'lanish":"Написать"}</button>
                </div>
              );
            })}
          </div>
        )}
        {/* COMMENTS */}
        {tab==="comments"&&(
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <div style={{background:"white",border:"1.5px solid #e8ecf2",borderRadius:13,padding:14}}>
              <div style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:700,marginBottom:10}}>{t.writeComment}</div>
              <div style={{display:"flex",gap:4,marginBottom:10}}>
                {[1,2,3,4,5].map(i=>(
                  <button key={i} style={{border:"none",background:"transparent",cursor:"pointer",padding:"2px 4px"}} onClick={()=>setCommentRating(i)}>
                    <svg width="22" height="22" viewBox="0 0 12 12" fill={i<=commentRating?"#f59e0b":"#e2e8f0"}><path d="M6 1l1.39 2.82L10.5 4.27l-2.25 2.19.53 3.09L6 7.77 3.22 9.55l.53-3.09L1.5 4.27l3.11-.45z"/></svg>
                  </button>
                ))}
              </div>
              <textarea className="wiz-input" style={{resize:"none",height:80,fontFamily:"'DM Sans',sans-serif"}} placeholder={t.yourComment} value={commentText} onChange={e=>setCommentText(e.target.value)}/>
              <button className="btn-main" style={{background:seller.color,marginTop:10,width:"100%"}} onClick={submitComment}>{t.submitComment}</button>
            </div>
            {comments.length===0?(
              <div className="empty-state"><div style={{fontSize:44}}>💬</div><div className="empty-title">{t.noComments}</div></div>
            ):comments.map(cm=>(
              <div key={cm.id} style={{background:"white",border:"1.5px solid #e8ecf2",borderRadius:13,padding:14}}>
                <div style={{display:"flex",gap:10,marginBottom:8}}>
                  <img src={IMG.avatar(cm.avatar)} alt="" style={{width:40,height:40,borderRadius:"50%",objectFit:"cover",flexShrink:0}} onError={e=>{e.target.onerror=null;e.target.src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Crect width='40' height='40' rx='20' fill='%23f0f9ff'/%3E%3Ctext x='20' y='26' text-anchor='middle' font-size='18'%3E👤%3C/text%3E%3C/svg%3E";}}/>
                  <div style={{flex:1}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                      <span style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:700}}>{cm.author}</span>
                      <span style={{fontSize:11,color:"#94a3b8"}}>{fmtD(cm.date)}</span>
                    </div>
                    <Stars rating={cm.rating} size={12}/>
                  </div>
                </div>
                <p style={{fontSize:13,color:"#475569",lineHeight:1.55}}>{cm.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
      {/* Sticky CTA */}
      <div style={{position:"fixed",bottom:68,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:430,padding:"10px 16px",background:"white",borderTop:"1px solid #e8ecf2",zIndex:100}}>
        <button className="btn-main" style={{background:seller.color,width:"100%",fontSize:15}} onClick={onSubscribe}>💧 {t.subscribe} — {seller.name}</button>
      </div>
    </div>
  );
}

// ─── Home Screen ──────────────────────────────────────────────────────────────
function HomeScreen({lang,t,region,setRegion,onOpenSeller}){
  const [q,setQ]=useState("");const [filter,setFilter]=useState("ALL");const [sort,setSort]=useState("rating");const [exp,setExp]=useState(null);
  const filters=[{k:"ALL",l:t.filterAll},{k:"FILTERED_TAP",l:t.filterFiltered},{k:"UNDERGROUND",l:t.filterUnderground},{k:"SPRING",l:t.filterSpring},{k:"MIXED",l:t.filterMixed}];
  const sellers=SELLERS.filter(s=>s.regionIds.includes(region.id)).filter(s=>filter==="ALL"||s.source===filter).filter(s=>{const v=q.toLowerCase();return s.name.toLowerCase().includes(v)||s.desc.toLowerCase().includes(v);}).sort((a,b)=>sort==="rating"?b.rating-a.rating:sort==="price"?a.products[0].price-b.products[0].price:a.dist-b.dist);
  return(
    <div className="screen-inner">
      <div className="page-header sticky-header">
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
          <div><h2 className="page-title">💧 <span style={{color:"#0ea5e9"}}>Suv</span>Bozor</h2><button className="region-pill" onClick={()=>setRegion(null)}>📍 {lang==="uz"?region.nameUz:region.nameRu} ▾</button></div>
        </div>
        <div style={{position:"relative",marginBottom:12}}>
          <span style={{position:"absolute",left:13,top:"50%",transform:"translateY(-50%)",color:"#94a3b8",display:"flex",pointerEvents:"none"}}><svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="6.5" cy="6.5" r="4.5"/><path d="M13 13l-2.5-2.5" strokeLinecap="round"/></svg></span>
          <input className="search-inp" placeholder={t.searchPlaceholder} value={q} onChange={e=>setQ(e.target.value)}/>
        </div>
        <div className="filters-row">{filters.map(f=><button key={f.k} className={`chip${filter===f.k?" chip-a":""}`} onClick={()=>setFilter(f.k)}>{f.l}</button>)}</div>
      </div>
      <div className="results-bar"><span className="rl"><b>{sellers.length}</b> {t.sellers} · 📍 {t.nearby}</span><select className="sort-sel" value={sort} onChange={e=>setSort(e.target.value)}><option value="rating">⭐ {t.sortRating}</option><option value="price">💰 {t.sortPrice}</option><option value="distance">📍 {t.sortDistance}</option></select></div>
      <div className="cards-list">
        {sellers.length===0?(
          <div className="empty-state"><div style={{fontSize:44}}>🔍</div><div className="empty-title">{t.noResults}</div><div className="empty-hint">{t.tryOther}</div></div>
        ):sellers.map((s,i)=>{
          const src=SRC[s.source];const isExp=exp===s.id;
          return(
            <div key={s.id} className="card" style={{"--cc":s.color,animationDelay:`${i*70}ms`}}>
              {/* Banner image */}
              <div style={{margin:"-16px -16px 14px",height:95,overflow:"hidden",position:"relative"}}>
                <img src={IMG.water(s.id)} alt="" style={{width:"100%",height:"100%",objectFit:"cover",filter:"brightness(.88)"}} onError={e=>e.target.style.display="none"}/>
                <div style={{position:"absolute",inset:0,background:`linear-gradient(to right,${s.color}cc,${s.color}33)`}}/>
                <div style={{position:"absolute",bottom:10,left:14,display:"flex",alignItems:"center",gap:10}}>
                  <img src={IMG.logo(s.id)} alt={s.name} style={{width:40,height:40,borderRadius:11,objectFit:"cover",border:"2px solid rgba(255,255,255,.6)"}} onError={e=>e.target.style.display="none"}/>
                  <div><div style={{fontFamily:"'Syne',sans-serif",fontSize:16,fontWeight:800,color:"white",letterSpacing:"-.3px"}}>{s.name}</div><div style={{fontSize:11,color:"rgba(255,255,255,.8)"}}>{src.icon} {src[lang]}</div></div>
                </div>
                {s.badge&&<div style={{position:"absolute",top:10,right:10,background:"rgba(0,0,0,.5)",color:"white",fontSize:10,fontWeight:800,padding:"3px 8px",borderRadius:6}}>{s.badge}</div>}
              </div>
              <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:10}}><Stars rating={Math.round(s.rating)} size={13}/><b style={{fontSize:12}}>{s.rating}</b><span style={{fontSize:11,color:"#94a3b8"}}>({s.reviews})</span><span style={{marginLeft:"auto",fontSize:11,color:"#94a3b8"}}>📍 {lang==="uz"?s.districtName.uz:s.districtName.ru} · {s.dist}km</span></div>
              <div className="price-band">
                <div><div className="price-lbl">{s.products[0].name}</div><div className="price-val" style={{color:s.color}}>{fmtP(s.products[0].price)}<span className="price-unit"> {t.perBottle}</span></div></div>
                <div style={{textAlign:"right"}}><div className="price-lbl">{t.deliveryFee}</div><div className="price-val" style={{color:s.fee===0?"#10b981":"#64748b"}}>{s.fee===0?t.free:`${t.from} ${fmtP(s.fee)}`}</div></div>
              </div>
              <div className="tags-row">{s.tags.map(tg=><span key={tg} className="tag">{tg}</span>)}</div>
              {isExp&&s.products.length>1&&<div className="products-exp">{s.products.map(p=><div key={p.name} style={{display:"flex",justifyContent:"space-between",fontSize:13}}><span style={{fontWeight:500}}>🫙 {p.name}</span><span>{fmtP(p.price)}{p.dep>0&&<span style={{fontSize:11,color:"#94a3b8"}}> · {t.deposit}: {fmtP(p.dep)}</span>}</span></div>)}</div>}
              <div className="card-actions">
                {s.products.length>1&&<button className="btn-ghost" onClick={()=>setExp(isExp?null:s.id)}>{isExp?"▲":"▼"} {s.products.length} {t.products}</button>}
                <button className="btn-ghost" onClick={()=>onOpenSeller(s)} style={{color:"#475569"}}>👁 {t.about}</button>
                <button className="btn-main" style={{background:s.color}} onClick={()=>onOpenSeller(s)}>{t.subscribe}</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Subscriptions ────────────────────────────────────────────────────────────
function SubsScreen({lang,t,onGoHome}){
  const [subs,setSubs]=useState(MOCK_SUBS);const [exp,setExp]=useState(null);const [confirmId,setConfirmId]=useState(null);
  function doCancel(id){setSubs(prev=>prev.map(s=>s.id===id?{...s,status:"CANCELLATION_REQUESTED"}:s));setConfirmId(null);}
  return(
    <div className="screen-inner">
      <div className="page-header"><h2 className="page-title">{t.mySubs}</h2><p style={{fontSize:13,color:"#94a3b8",marginTop:2,paddingBottom:14}}>{subs.filter(s=>s.status==="ACTIVE").length} {t.subActive.toLowerCase()}</p></div>
      {confirmId&&<div className="modal-backdrop"><div className="modal-sheet"><div style={{fontSize:36,marginBottom:10}}>⚠️</div><h3 className="modal-title">{lang==="uz"?"Obunani bekor qilish?":"Отменить подписку?"}</h3><p style={{fontSize:14,color:"#64748b"}}>{lang==="uz"?"Bu amalni qaytarib bo'lmaydi.":"Это действие необратимо."}</p><div style={{display:"flex",gap:10,marginTop:20}}><button className="btn-ghost" style={{flex:1}} onClick={()=>setConfirmId(null)}>{lang==="uz"?"Yo'q":"Нет"}</button><button className="btn-danger" style={{flex:1}} onClick={()=>doCancel(confirmId)}>{t.cancelSub}</button></div></div></div>}
      <div className="cards-list">
        {subs.length===0?(
          <div className="empty-state"><div style={{fontSize:44}}>📋</div><div className="empty-title">{t.noSubs}</div><div className="empty-hint">{t.noSubsHint}</div><button className="btn-main" style={{marginTop:16,background:"#0ea5e9"}} onClick={onGoHome}>{t.goSellers}</button></div>
        ):subs.map((s,i)=>{
          const isExp=exp===s.id;const bb=s.bottleBalance;const da=s.depositAccount;const pct=bb?Math.round((bb.delivered/bb.purchased)*100):0;
          return(
            <div key={s.id} className="card" style={{"--cc":s.sellerColor,animationDelay:`${i*80}ms`}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
                <div style={{display:"flex",gap:10,alignItems:"center"}}>
                  <img src={IMG.logo(s.sellerId)} alt={s.sellerName} style={{width:42,height:42,borderRadius:12,objectFit:"cover",border:`2px solid ${s.sellerColor}30`}} onError={e=>e.target.style.display="none"}/>
                  <div><div className="card-name">{s.sellerName}</div>{s.label&&<div style={{fontSize:12,color:"#94a3b8"}}>🏷️ {s.label}</div>}</div>
                </div>
                <SubBadge status={s.status} t={t}/>
              </div>
              {bb&&<div style={{border:`1.5px solid ${s.sellerColor}20`,background:`${s.sellerColor}08`,borderRadius:12,padding:12,marginBottom:2}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}><span style={{fontSize:12,fontWeight:600,color:"#64748b"}}>{t.bottleBalance}</span><span style={{fontSize:12,color:"#64748b"}}>{bb.delivered}/{bb.purchased} {t.bottles}</span></div><div style={{height:7,background:"#e2e8f0",borderRadius:10,overflow:"hidden"}}><div style={{height:"100%",width:`${pct}%`,background:s.sellerColor,borderRadius:10,transition:"width .6s"}}/></div><div style={{display:"flex",justifyContent:"space-between",marginTop:6}}><span style={{fontSize:11,color:"#94a3b8"}}>✅ {bb.delivered} {t.delivered}</span><span style={{fontSize:11,color:"#94a3b8"}}>🛒 {bb.purchased} {t.purchased}</span></div></div>}
              {isExp&&da&&<div style={{background:"#f8fafc",border:"1.5px solid #e8ecf2",borderRadius:12,padding:12,margin:"10px 0",animation:"fadeDown .2s ease"}}><div style={{fontSize:12,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:.5,marginBottom:10}}>{t.depositAccount}</div><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>{[{l:t.bottlesGiven,v:da.given,c:"#1a1a2e"},{l:t.bottlesReturned,v:da.returned,c:"#10b981"},{l:t.bottlesLost,v:da.lost,c:da.lost>0?"#ef4444":"#64748b"},{l:t.totalPaid,v:fmtP(da.totalPaid),c:s.sellerColor}].map((d,j)=><div key={j} style={{background:"white",borderRadius:9,padding:"9px 11px"}}><span style={{display:"block",fontSize:10,color:"#94a3b8",fontWeight:500,marginBottom:3}}>{d.l}</span><span style={{display:"block",fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:700,color:d.c}}>{d.v}</span></div>)}</div></div>}
              <div className="card-actions" style={{marginTop:12}}>
                <button className="btn-ghost" onClick={()=>setExp(isExp?null:s.id)}>{isExp?"▲":"▼"} {t.manageSub}</button>
                {s.status==="ACTIVE"&&<button className="btn-danger-outline" onClick={()=>setConfirmId(s.id)}>{t.cancelSub}</button>}
                {s.status==="CANCELLATION_REQUESTED"&&<button className="btn-main" style={{background:s.sellerColor}} onClick={()=>setSubs(prev=>prev.map(x=>x.id===s.id?{...x,status:"ACTIVE"}:x))}>{t.reactivate}</button>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Orders ───────────────────────────────────────────────────────────────────
function OrdersScreen({lang,t}){
  const [filter,setFilter]=useState("ALL");
  const sL={ALL:lang==="uz"?"Barchasi":"Все",PENDING:t.orderPending,CONFIRMED:t.orderConfirmed,DELIVERED:t.orderDelivered,CANCELLED:t.orderCancelled};
  const orders=MOCK_ORDERS.filter(o=>filter==="ALL"||o.status===filter);
  return(
    <div className="screen-inner">
      <div className="page-header sticky-header"><h2 className="page-title">{t.orderHistory}</h2><div className="filters-row" style={{marginTop:12}}>{Object.keys(sL).map(s=><button key={s} className={`chip${filter===s?" chip-a":""}`} onClick={()=>setFilter(s)}>{sL[s]}</button>)}</div></div>
      <div className="cards-list">
        {orders.length===0?<div className="empty-state"><div style={{fontSize:44}}>📦</div><div className="empty-title">{t.noOrders}</div><div className="empty-hint">{t.noOrdersHint}</div></div>
        :orders.map((o,i)=>(
          <div key={o.id} className="card" style={{"--cc":o.sellerColor,animationDelay:`${i*70}ms`}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}><div><div className="card-name">{o.sellerName}</div><div style={{fontSize:12,color:"#94a3b8",marginTop:2}}>📅 {fmtD(o.date)}</div></div><OrdBadge status={o.status} t={t}/></div>
            <div style={{display:"flex",flexDirection:"column",gap:5,marginBottom:10}}>{o.items.map(it=><div key={it.name} style={{display:"flex",justifyContent:"space-between",fontSize:13}}><span>🫙 {it.name} × {it.qty}</span><span style={{fontWeight:600}}>{fmtP(it.price*it.qty)}</span></div>)}</div>
            <div style={{borderTop:"1px solid #e8ecf2",paddingTop:9,display:"flex",flexDirection:"column",gap:4}}>
              {o.fee>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:13,color:"#64748b"}}><span>{t.deliveryFee}</span><span>+{fmtP(o.fee)}</span></div>}
              {o.discount>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:13,color:"#10b981"}}><span>{t.discount}</span><span>-{fmtP(o.discount)}</span></div>}
              <div style={{display:"flex",justifyContent:"space-between",fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:700,color:o.sellerColor,marginTop:2}}><span>{t.total}</span><span>{fmtP(o.total)}</span></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Profile ──────────────────────────────────────────────────────────────────
function ProfileScreen({lang,setLang,t,region,setRegion}){
  const user={name:"Alisher Karimov",phone:"+998 90 123 45 67"};
  const stats=[{l:lang==="uz"?"Obunalar":"Подписки",v:MOCK_SUBS.filter(s=>s.status==="ACTIVE").length,i:"📋"},{l:lang==="uz"?"Buyurtmalar":"Заказы",v:MOCK_ORDERS.length,i:"📦"},{l:lang==="uz"?"Yetkazilgan":"Доставлено",v:MOCK_ORDERS.filter(o=>o.status==="DELIVERED").length,i:"✅"}];
  return(
    <div className="screen-inner">
      <div className="page-header"><h2 className="page-title">{t.profile}</h2></div>
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",padding:"28px 20px 20px"}}>
        <div style={{width:72,height:72,borderRadius:22,background:"#f0f9ff",border:"2px solid #bae6fd",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:10,fontSize:36}}>👤</div>
        <div style={{fontFamily:"'Syne',sans-serif",fontSize:19,fontWeight:700}}>{user.name}</div>
        <div style={{fontSize:14,color:"#64748b",marginTop:4}}>{user.phone}</div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,padding:"0 16px 16px"}}>
        {stats.map(s=><div key={s.l} style={{background:"white",border:"1.5px solid #e8ecf2",borderRadius:14,padding:"13px 10px",textAlign:"center"}}><div style={{fontSize:20,marginBottom:5}}>{s.i}</div><div style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:800,color:"#0ea5e9"}}>{s.v}</div><div style={{fontSize:10,color:"#94a3b8",fontWeight:500,marginTop:2}}>{s.l}</div></div>)}
      </div>
      <div style={{background:"white",borderTop:"1px solid #e8ecf2",borderBottom:"1px solid #e8ecf2",marginBottom:16}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 20px",borderBottom:"1px solid #e8ecf2"}}>
          <span style={{fontSize:13,color:"#64748b",fontWeight:500}}>{t.region}</span>
          <button style={{border:"none",background:"transparent",fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:600,color:"#0ea5e9",cursor:"pointer",padding:0}} onClick={()=>setRegion(null)}>{region.icon} {lang==="uz"?region.nameUz:region.nameRu} ✎</button>
        </div>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 20px"}}>
          <span style={{fontSize:13,color:"#64748b",fontWeight:500}}>{t.language}</span>
          <div className="lang-toggle">{["uz","ru"].map(l=><button key={l} className={`lang-btn${lang===l?" active":""}`} onClick={()=>setLang(l)}>{l.toUpperCase()}</button>)}</div>
        </div>
      </div>
      <div style={{padding:"0 16px 16px"}}><button style={{width:"100%",border:"1.5px solid #fee2e2",background:"#fff5f5",borderRadius:11,color:"#ef4444",fontFamily:"'DM Sans',sans-serif",fontSize:14,fontWeight:600,padding:13,cursor:"pointer"}}>🚪 {t.logout}</button></div>
    </div>
  );
}

// ─── Nav Icons ────────────────────────────────────────────────────────────────
const HomeIco  = ({a})=><svg width="22" height="22" viewBox="0 0 24 24" fill={a?"#0ea5e9":"none"} stroke={a?"#0ea5e9":"#94a3b8"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
const SubsIco  = ({a})=><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={a?"#0ea5e9":"#94a3b8"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>;
const OrdIco   = ({a})=><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={a?"#0ea5e9":"#94a3b8"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>;
const MapIco   = ({a})=><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={a?"#0ea5e9":"#94a3b8"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>;
const ProfIco  = ({a})=><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={a?"#0ea5e9":"#94a3b8"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;

// ─── App Root ─────────────────────────────────────────────────────────────────
export default function App(){
  const [lang,setLang]=useState("uz");
  const [region,setRegion]=useState(null);
  const [tab,setTab]=useState("home");
  const [activeSeller,setActiveSeller]=useState(null);
  const [subscribeSeller,setSubscribeSeller]=useState(null);
  const [mounted,setMounted]=useState(false);
  const t=T[lang];
  useEffect(()=>setMounted(true),[]);

  const navItems=[
    {k:"home",  Ic:HomeIco, l:t.navHome},
    {k:"subs",  Ic:SubsIco, l:t.navSubs},
    {k:"orders",Ic:OrdIco,  l:t.navOrders},
    {k:"map",   Ic:MapIco,  l:t.navMap},
    {k:"profile",Ic:ProfIco,l:t.navProfile},
  ];

  const CSS = `
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
    :root{--bg:#f5f7fa;--surface:#fff;--border:#e8ecf2;--text:#1a1a2e;--muted:#94a3b8;--sub:#64748b;--accent:#0ea5e9;--r:18px;--rs:10px;--nav:68px;}
    html,body{background:var(--bg);font-family:'DM Sans',sans-serif;color:var(--text);height:100%;overscroll-behavior:none;}
    .app{max-width:430px;margin:0 auto;min-height:100vh;display:flex;flex-direction:column;opacity:0;transform:translateY(12px);transition:opacity .35s,transform .35s;}
    .app.on{opacity:1;transform:translateY(0);}
    .screen-inner{flex:1;overflow-y:auto;padding-bottom:calc(var(--nav)+12px);}
    @keyframes cardIn{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
    @keyframes fadeDown{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}
    @keyframes sheetUp{from{transform:translateY(100%);opacity:0}to{transform:translateY(0);opacity:1}}
    @keyframes bgFadeIn{from{opacity:0}to{opacity:1}}
    @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
    @keyframes tileIn{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:scale(1)}}
    @keyframes dropBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
    @keyframes mapPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}
    @keyframes slideUp{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:translateY(0)}}

    .page-header{background:var(--surface);padding:16px 20px 0;box-shadow:0 1px 0 var(--border);}
    .sticky-header{position:sticky;top:0;z-index:50;}
    .page-title{font-family:'Syne',sans-serif;font-size:22px;font-weight:800;letter-spacing:-.5px;}
    .region-pill{border:none;background:#f0f9ff;color:var(--accent);font-size:12px;font-weight:600;font-family:'DM Sans',sans-serif;padding:4px 10px;border-radius:20px;cursor:pointer;margin-top:4px;display:block;}
    .search-inp{width:100%;padding:11px 14px 11px 40px;border:1.5px solid var(--border);border-radius:var(--rs);font-size:14px;font-family:'DM Sans',sans-serif;background:var(--bg);color:var(--text);outline:none;transition:border-color .2s,box-shadow .2s;}
    .search-inp:focus{border-color:var(--accent);box-shadow:0 0 0 3px rgba(14,165,233,.12);background:white;}
    .search-inp::placeholder{color:var(--muted);}
    .filters-row{display:flex;gap:8px;overflow-x:auto;padding-bottom:14px;scrollbar-width:none;}
    .filters-row::-webkit-scrollbar{display:none;}
    .chip{border:1.5px solid transparent;background:var(--bg);border-radius:20px;padding:7px 14px;font-size:12.5px;font-weight:500;font-family:'DM Sans',sans-serif;color:var(--sub);cursor:pointer;white-space:nowrap;transition:all .18s;}
    .chip.chip-a{background:var(--text);color:white;border-color:var(--text);}
    .results-bar{display:flex;align-items:center;justify-content:space-between;padding:10px 20px 6px;}
    .rl{font-size:13px;color:var(--muted);}
    .rl b{color:var(--text);}
    .sort-sel{border:1.5px solid var(--border);background:var(--surface);border-radius:8px;padding:5px 10px;font-size:12px;font-family:'DM Sans',sans-serif;color:var(--sub);font-weight:500;outline:none;cursor:pointer;}
    .cards-list{display:flex;flex-direction:column;gap:12px;padding:8px 16px 16px;}
    .card{background:var(--surface);border-radius:var(--r);padding:16px;border:1.5px solid var(--border);box-shadow:0 2px 10px rgba(0,0,0,.055);position:relative;overflow:hidden;animation:cardIn .38s ease both;}
    .card::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:var(--cc);opacity:.65;}
    .card-badge{color:white;font-size:10px;font-weight:800;font-family:'Syne',sans-serif;letter-spacing:.8px;padding:3px 8px;border-radius:6px;}
    .card-name{font-family:'Syne',sans-serif;font-size:16px;font-weight:700;letter-spacing:-.3px;}
    .source-chip{font-size:11px;font-weight:600;padding:3px 8px;border-radius:6px;}
    .price-band{display:flex;justify-content:space-between;align-items:flex-end;background:var(--bg);border-radius:11px;padding:11px 13px;margin-bottom:10px;}
    .price-lbl{font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:.5px;font-weight:600;margin-bottom:3px;}
    .price-val{font-family:'Syne',sans-serif;font-size:15px;font-weight:700;}
    .price-unit{font-size:10px;font-weight:400;color:var(--muted);font-family:'DM Sans',sans-serif;}
    .tags-row{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:12px;}
    .tag{font-size:11px;font-weight:500;color:var(--sub);background:var(--bg);padding:3px 9px;border-radius:6px;border:1px solid var(--border);}
    .products-exp{background:var(--bg);border-radius:10px;padding:10px 12px;margin-bottom:12px;display:flex;flex-direction:column;gap:7px;animation:fadeDown .2s ease;}
    .card-actions{display:flex;gap:8px;align-items:center;}
    .btn-main{flex:1;border:none;border-radius:11px;color:white;font-family:'Syne',sans-serif;font-size:13.5px;font-weight:700;padding:11px;cursor:pointer;transition:opacity .15s,transform .15s;}
    .btn-main:active{opacity:.82;transform:scale(.98);}
    .btn-ghost{border:1.5px solid var(--border);background:var(--bg);border-radius:11px;font-family:'DM Sans',sans-serif;font-size:12px;font-weight:500;color:var(--sub);padding:9px 12px;cursor:pointer;white-space:nowrap;transition:background .15s;}
    .btn-ghost:active{background:var(--border);}
    .btn-danger{border:none;background:#ef4444;border-radius:11px;color:white;font-family:'Syne',sans-serif;font-size:13px;font-weight:700;padding:11px;cursor:pointer;}
    .btn-danger-outline{border:1.5px solid #ef4444;background:transparent;border-radius:11px;color:#ef4444;font-family:'DM Sans',sans-serif;font-size:12px;font-weight:600;padding:9px 14px;cursor:pointer;white-space:nowrap;}
    .empty-state{display:flex;flex-direction:column;align-items:center;gap:8px;padding:50px 20px;text-align:center;}
    .empty-title{font-family:'Syne',sans-serif;font-size:17px;font-weight:700;color:var(--sub);}
    .empty-hint{font-size:13px;color:var(--muted);}
    .bottom-nav{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:430px;height:var(--nav);background:var(--surface);border-top:1.5px solid var(--border);display:flex;align-items:center;z-index:200;padding-bottom:env(safe-area-inset-bottom);}
    .nav-btn{flex:1;border:none;background:transparent;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 4px;transition:transform .15s;}
    .nav-btn:active{transform:scale(.9);}
    .nav-lbl{font-size:10px;font-weight:600;font-family:'DM Sans',sans-serif;color:var(--muted);transition:color .15s;}
    .nav-a .nav-lbl{color:var(--accent);}
    .onboard-overlay{position:fixed;inset:0;z-index:1000;background:linear-gradient(160deg,#e0f2fe,#f5f7fa 50%,#ede9fe);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;}
    .onboard-sheet{width:100%;max-width:430px;background:var(--surface);border-radius:28px 28px 0 0;padding:0 0 env(safe-area-inset-bottom);box-shadow:0 -8px 40px rgba(0,0,0,.12);max-height:90vh;display:flex;flex-direction:column;animation:sheetUp .45s cubic-bezier(.34,1.56,.64,1) both;}
    .onboard-top{display:flex;justify-content:flex-end;padding:16px 20px 0;}
    .onboard-hero{text-align:center;padding:8px 24px 20px;}
    .onboard-drop{font-size:48px;margin-bottom:10px;animation:dropBounce 1.8s ease infinite;}
    .onboard-title{font-family:'Syne',sans-serif;font-size:24px;font-weight:800;margin-bottom:6px;}
    .onboard-sub{font-size:14px;color:var(--sub);line-height:1.5;}
    .onboard-sw{position:relative;padding:0 20px;margin-bottom:12px;}
    .osi{position:absolute;left:33px;top:50%;transform:translateY(-50%);font-size:14px;pointer-events:none;}
    .onboard-search{width:100%;padding:11px 14px 11px 40px;border:1.5px solid var(--border);border-radius:var(--rs);font-size:14px;font-family:'DM Sans',sans-serif;background:var(--bg);color:var(--text);outline:none;}
    .onboard-search:focus{border-color:var(--accent);}
    .region-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;padding:0 20px;overflow-y:auto;flex:1;scrollbar-width:none;max-height:300px;}
    .region-grid::-webkit-scrollbar{display:none;}
    .region-tile{border:1.5px solid var(--border);background:var(--bg);border-radius:13px;padding:11px 12px;display:flex;align-items:center;gap:8px;cursor:pointer;text-align:left;transition:all .18s;position:relative;animation:tileIn .3s ease both;}
    .region-tile.selected{border-color:var(--accent);background:#f0f9ff;}
    .ri{font-size:18px;flex-shrink:0;} .rn{font-size:12px;font-weight:600;line-height:1.3;flex:1;} .rc{position:absolute;top:7px;right:9px;color:var(--accent);font-size:11px;font-weight:800;}
    .onboard-footer{padding:16px 20px;}
    .btn-cta{width:100%;border:none;border-radius:var(--rs);background:#e2e8f0;color:var(--muted);font-family:'Syne',sans-serif;font-size:15px;font-weight:700;padding:15px;cursor:not-allowed;transition:all .25s;}
    .btn-cta.ready{background:var(--text);color:white;cursor:pointer;}
    .lang-toggle{display:flex;gap:4px;background:var(--bg);border-radius:8px;padding:3px;}
    .lang-btn{border:none;background:transparent;padding:4px 10px;border-radius:6px;font-size:12px;font-weight:600;font-family:'DM Sans',sans-serif;cursor:pointer;color:var(--muted);transition:all .2s;}
    .lang-btn.active{background:var(--surface);color:var(--text);box-shadow:0 1px 4px rgba(0,0,0,.1);}
    .back-btn{position:absolute;top:16px;left:16px;width:36px;height:36px;border:none;background:rgba(255,255,255,.9);border-radius:11px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.1);z-index:5;}
    .back-btn:active{transform:scale(.92);}
    .sub-page{position:fixed;inset:0;z-index:400;background:var(--bg);display:flex;flex-direction:column;max-width:430px;margin:0 auto;animation:slideUp .3s ease both;}
    .wiz-input{width:100%;padding:12px 14px;border:1.5px solid var(--border);border-radius:var(--rs);font-size:14px;font-family:'DM Sans',sans-serif;color:var(--text);outline:none;background:var(--bg);transition:border-color .2s,box-shadow .2s;}
    .wiz-input:focus{border-color:var(--accent);box-shadow:0 0 0 3px rgba(14,165,233,.12);background:white;}
    .wiz-err-inp{border-color:#ef4444!important;}
    .modal-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:600;display:flex;align-items:flex-end;justify-content:center;animation:bgFadeIn .2s ease;}
    .modal-sheet{width:100%;max-width:430px;background:var(--surface);border-radius:24px 24px 0 0;padding:24px 24px 32px;text-align:center;animation:sheetUp .3s cubic-bezier(.34,1.56,.64,1) both;}
    .modal-title{font-family:'Syne',sans-serif;font-size:18px;font-weight:700;margin-bottom:8px;}
  `;

  return(
    <>
      <style>{CSS}</style>
      <div className={`app${mounted?" on":""}`}>
        {!region&&<RegionOnboarding lang={lang} setLang={setLang} onComplete={r=>setRegion(r)}/>}
        {region&&(
          <>
            {/* Seller detail overlay */}
            {activeSeller&&!subscribeSeller&&(
              <div style={{position:"fixed",inset:0,zIndex:300,background:"#f5f7fa",overflowY:"auto",maxWidth:430,margin:"0 auto"}}>
                <SellerDetail seller={activeSeller} lang={lang} t={t} onBack={()=>setActiveSeller(null)} onSubscribe={()=>setSubscribeSeller(activeSeller)}/>
              </div>
            )}
            {/* Subscribe full page */}
            {subscribeSeller&&(
              <SubscribePage seller={subscribeSeller} lang={lang} onBack={()=>setSubscribeSeller(null)} onSuccess={()=>{setSubscribeSeller(null);setActiveSeller(null);setTab("subs");}}/>
            )}
            {/* Main tabs */}
            <div key={tab} style={{flex:1,overflow:tab==="map"?"hidden":"auto"}}>
              {tab==="home"    &&<HomeScreen    lang={lang} t={t} region={region} setRegion={setRegion} onOpenSeller={s=>setActiveSeller(s)}/>}
              {tab==="subs"    &&<SubsScreen    lang={lang} t={t} onGoHome={()=>setTab("home")}/>}
              {tab==="orders"  &&<OrdersScreen  lang={lang} t={t}/>}
              {tab==="map"     &&<MapScreen     lang={lang} t={t} onOpenSeller={s=>{setActiveSeller(s);setTab("home");}}/>}
              {tab==="profile" &&<ProfileScreen lang={lang} setLang={setLang} t={t} region={region} setRegion={setRegion}/>}
            </div>
            {/* Bottom nav */}
            <nav className="bottom-nav">
              {navItems.map(({k,Ic,l})=>(
                <button key={k} className={`nav-btn${tab===k?" nav-a":""}`} onClick={()=>setTab(k)}>
                  <Ic a={tab===k}/>
                  <span className="nav-lbl">{l}</span>
                </button>
              ))}
            </nav>
          </>
        )}
      </div>
    </>
  );
}
