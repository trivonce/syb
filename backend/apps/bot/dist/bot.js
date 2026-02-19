"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const grammy_1 = require("grammy");
const conversations_1 = require("@grammyjs/conversations");
const database_1 = require("@repo/database");
const config_1 = require("@repo/config");
if (!config_1.config.TELEGRAM_BOT_TOKEN) {
    console.error('TELEGRAM_BOT_TOKEN is not defined');
    process.exit(1);
}
const bot = new grammy_1.Bot(config_1.config.TELEGRAM_BOT_TOKEN);
const prisma = new database_1.PrismaClient();
// 2. Middleware
bot.use((0, grammy_1.session)({ initial: () => ({}) }));
bot.use((0, conversations_1.conversations)());
// Helper to show main menu
async function sendMainMenu(ctx, lang) {
    const finalMessages = {
        sellers: lang === 'uz' ? '🌊 Buyurtma berish' : '🌊 Заказать воду', // Changed text as per Inline Button norm
        // Inline buttons for other actions? Or keep them as text menu?
        // User said "instead for existing users it should send incline button to open telegram web app okay".
        // Usually main menu commands like "Balance", "About" are kept in Reply Keyboard for persistent access,
        // while Web App is often an Inline Button or a dedicated Reply Button.
        // But the user specifically said "send incline button ... instead".
        // If I replace the whole menu with Inline, deeper navigation is needed (callbacks).
        // If I ADD Inline Button to the message, but keep Reply Keyboard for others?
        // "it is returning Asosiy menyu: text only. But instead ... send incline button"
        // Maybe the user wants ONLY an inline button message?
        // "Asosiy menyu" text + Inline Button.
        // I will attach the Inline Keyboard to the message.
        // I will also keep the Reply Keyboard because "Balance", "About" etc are useful.
        // Or maybe the user implies the Web App REPLACES the menu?
        // "open telegram web app okay. in telegram web app fetch user..."
        // I'll assume they want the Web App button to be prominent INLINE.
        // Let's keep Reply Keyboard for fallback/legacy, but add Inline for Web App.
        // Actually, user said "instead". Maybe they want to remove Reply Keyboard?
        // But "Balance", "Contact" etc. are handled by `bot.hears`. If I remove Reply Keyboard, users can't click them easily.
        // I will KEEP Reply Keyboard but ADD Inline Button for Web App.
        // Wait, standard pattern is Reply Keyboard has "Open App" button.
        // User explicitly asked for "incline button" (Inline).
        subscription: lang === 'uz' ? '📦 Mening obunam' : '📦 Моя подписка',
        balance: lang === 'uz' ? '💧 Balans' : '💧 Баланс',
        about: lang === 'uz' ? 'ℹ️ Biz haqimizda' : 'ℹ️ О нас',
        contact: lang === 'uz' ? '📞 Administratorga aloqa' : '📞 Связь с админом',
    };
    const telegramId = ctx.from?.id.toString();
    const webAppUrl = `https://3c54-188-113-222-10.ngrok-free.app/?telegramId=${telegramId}`;
    // Reply Layout (Keep for other options)
    const replyKeyboard = new grammy_1.Keyboard()
        .text(finalMessages.subscription).text(finalMessages.balance).row()
        .text(finalMessages.about).text(finalMessages.contact)
        .resized();
    // Inline Layout (For Web App)
    const inlineKeyboard = new grammy_1.InlineKeyboard()
        .webApp(finalMessages.sellers, webAppUrl);
    await ctx.reply(lang === 'uz' ? 'Asosiy menyu:' : 'Главное меню:', {
        reply_markup: inlineKeyboard
    });
    // Send separate message for Reply Keyboard? Or attach?
    // You cannot attach both Inline and Reply markup to ONE message.
    // So I send a text with Inline, and typically the Reply Keyboard is set by a separate message or previously.
    // If I want to verify Reply Keyboard is present, I should send it.
    // But user complained "text only".
    // I can send the Inline Button message, and ALSO send a hidden/persistent Reply Keyboard?
    // Actually, `reply_markup` can be one.
    // If I use Inline, I lose Reply.
    // Unless I send TWO messages.
    // Message 1: "Main Menu" with Inline Button.
    // Message 2: "Select option" with Reply Keyboard.
    // OR, I just rely on Inline.
    // If I rely on Inline, I must handle callbacks for Balance, About etc.
    // But `bot.hears` handles text. Reply Keyboard produces TEXT. Inline produces Callback (mostly).
    // EXCEPT `webApp` inline button opens app.
    // `text` inline button sends callback.
    // If I want to keep `bot.hears` working for other commands, I need Reply Keyboard.
    // But user wants Inline for Web App.
    // Strategy: Send Reply Keyboard with "Menu Options" AND Inline Keyboard for "Open App".
    // 1. Send message with Reply Keyboard (to set it).
    // 2. Send message with Inline Keyboard (to show the button).
    // OR just send ONE message with Inline Keyboard, and rely on user typing or previous Reply Keyboard?
    // The user said "send incline button... instead".
    // Maybe they want the Web App to be the primary interaction.
    // I will implement: Send Message with Inline Keyboard (WebApp).
    // I will comment out Reply Keyboard setting for "Sellers" but keep it for others?
    // Actually, I can set Reply Keyboard with `ctx.reply(..., { reply_markup: replyKeyboard })`.
    // It stays there.
    // Then I can send the Inline Button.
    // Let's try sending ONE message with Inline Keyboard.
    // But what about the other existing options? (Subscription, Balance).
    // I will keep them in Reply Keyboard.
    // So I need to set Reply Keyboard.
    // `ctx.reply` can only have one `reply_markup`.
    // So I'll send:
    // 1. "Choose option below" with Reply Keyboard (Subscription, Balance...).
    // 2. "Click to order:" with Inline Keyboard (Web App).
    // User complaint: "returning Asosiy menyu: text only" -> likely refers to the fact that the Reply Keyboard button for "Sellers" simply opened the app or sent text, but maybe they want the distinct Inline Button look.
    // Reply Keyboard WebApp button is VALID.
    // Why change? "send incline button ... instead".
    // Okay.
    // I will send the Reply Keyboard (minus the WebApp button) in a separate message or just attach it to the text.
    // WAIT. If I want Inline, I must attach it to a message.
    // I will use `reply_markup: inlineKeyboard`.
    // The Reply Keyboard usually persists.
    // To UPDATE/SET Reply Keyboard, I must send a message with it.
    // So:
    // await ctx.reply("Menu", { reply_markup: replyKeyboard });
    // await ctx.reply("Open App", { reply_markup: inlineKeyboard });
    // User request: "instead ... send incline button".
    // I will modify `sendMainMenu` to:
    // 1. Define Reply Keyboard (Subscription, etc).
    // 2. Define Inline Keyboard (Web App).
    // 3. Send message with Reply Keyboard (to ensure tools are available).
    // 4. Send message "🌊 Order Water" with Inline Keyboard.
    // Actually, asking user strictly: pure replacement or addition?
    // "instead for existing users it should send incline button".
    // I will prioritize Inline Button.
    await ctx.reply(lang === 'uz' ? 'Quyidagi tugma orqali buyurtma bering:' : 'Нажмите кнопку ниже, чтобы заказать:', {
        reply_markup: inlineKeyboard
    });
    // Also ensuring persistent menu is available
    await ctx.reply(lang === 'uz' ? 'Boshqa xizmatlar:' : 'Другие услуги:', {
        reply_markup: replyKeyboard
    });
}
// 3. Conversation Logic
async function onboarding(conversation, ctx) {
    try {
        // Step 1: Language
        const langKeyboard = new grammy_1.Keyboard().text('🇺🇿 O\'zbek').text('🇷🇺 Русский').resized();
        await ctx.reply('Iltimos, tilni tanlang / Пожалуйста, выберите язык', { reply_markup: langKeyboard });
        const langCtx = await conversation.waitFor('message:text');
        const text = langCtx.message.text;
        const lang = text.includes('O\'zbek') ? 'uz' : 'ru';
        langCtx.session.language = lang;
        console.log(`[Onboarding] Language selected: ${lang}`);
        const messages = {
            askPhone: lang === 'uz' ? 'Telefon raqamingizni yuboring' : 'Отправьте ваш номер телефона',
            sharePhone: lang === 'uz' ? '📱 Telefon raqamni yuborish' : '📱 Отправить номер',
            askRegion: lang === 'uz' ? 'Viloyatni tanlang' : 'Выберите область',
            askDistrict: lang === 'uz' ? 'Tumanni tanlang' : 'Выберите район',
            finish: lang === 'uz' ? 'Rahmat! Buyurtma berish uchun quyidagi tugmani bosing.' : 'Спасибо! Нажмите кнопку ниже, чтобы сделать заказ.',
            openApp: lang === 'uz' ? '🌊 Buyurtma berish' : '🌊 Заказать воду',
        };
        // Step 2: Phone
        const phoneKeyboard = new grammy_1.Keyboard().requestContact(messages.sharePhone).resized();
        await ctx.reply(messages.askPhone, { reply_markup: phoneKeyboard });
        console.log('[Onboarding] Waiting for phone...');
        const phoneCtx = await conversation.waitFor('message:contact');
        const phone = phoneCtx.message.contact.phone_number;
        console.log(`[Onboarding] Phone received: ${phone}`);
        // Step 3: Region
        console.log('[Onboarding] Fetching regions...');
        const regions = await conversation.external(() => prisma.region.findMany());
        if (regions.length === 0) {
            console.error('[Onboarding] No regions found in DB!');
            await ctx.reply('System error: No regions configuration found. Please contact support.');
            return;
        }
        const regionKeyboard = new grammy_1.Keyboard();
        regions.forEach(r => {
            // Use name based on lang, fallback to nameUz/Ru
            const name = lang === 'uz' ? (r.nameUz || r.nameOz) : r.nameRu;
            regionKeyboard.text(name ?? 'Unknown').row();
        });
        regionKeyboard.resized();
        await ctx.reply(messages.askRegion, { reply_markup: regionKeyboard });
        const regionCtx = await conversation.waitFor('message:text');
        const selectedRegionName = regionCtx.message.text;
        const selectedRegion = regions.find(r => (r.nameUz === selectedRegionName) || (r.nameRu === selectedRegionName) || (r.nameOz === selectedRegionName));
        if (!selectedRegion) {
            await ctx.reply('Error: Region not found. Please restart /start');
            return;
        }
        // Step 4: District
        const districts = await conversation.external(() => prisma.district.findMany({ where: { regionId: selectedRegion.id } }));
        const districtKeyboard = new grammy_1.Keyboard();
        let rowCount = 0;
        districts.forEach(d => {
            const name = lang === 'uz' ? (d.nameUz || d.nameOz) : d.nameRu;
            districtKeyboard.text(name ?? 'Unknown');
            rowCount++;
            if (rowCount % 2 === 0)
                districtKeyboard.row();
        });
        districtKeyboard.resized();
        await ctx.reply(messages.askDistrict, { reply_markup: districtKeyboard });
        const districtCtx = await conversation.waitFor('message:text');
        // Save User
        const telegramId = ctx.from?.id.toString();
        console.log(`[Onboarding] Saving user: ${telegramId}, ${phone}`);
        if (telegramId) {
            await conversation.external(async () => {
                await prisma.user.upsert({
                    where: { telegramId },
                    create: {
                        telegramId,
                        phoneNumber: phone,
                        language: lang,
                        name: ctx.from?.first_name,
                    },
                    update: {
                        phoneNumber: phone,
                        language: lang,
                    }
                });
            });
        }
        await sendMainMenu(ctx, lang);
    }
    catch (error) {
        console.error('[Onboarding] Conversation error:', error);
        await ctx.reply('An error occurred during onboarding. Please try /start again.');
    }
}
bot.use((0, conversations_1.createConversation)(onboarding));
// 4. Commands
bot.command('start', async (ctx) => {
    const telegramId = ctx.from?.id.toString();
    if (telegramId) {
        const user = await prisma.user.findUnique({ where: { telegramId } });
        if (user) {
            // User exists, show menu directly
            // Default to 'uz' if language is missing/invalid type
            const lang = (user.language === 'ru') ? 'ru' : 'uz';
            ctx.session.language = lang; // Restore session
            await sendMainMenu(ctx, lang);
            return;
        }
    }
    await ctx.conversation.enter('onboarding');
});
// 5. Menu Handlers
// We need to handle both languages for each button
// Regex matchers for simplicity or exact strings
bot.hears(['📦 Mening obunam', '📦 Моя подписка'], (ctx) => {
    ctx.reply(ctx.session.language === 'uz'
        ? "Sizda hozircha faol obuna yo'q."
        : "У вас пока нет активной подписки.");
});
bot.hears(['💧 Balans', '💧 Баланс'], (ctx) => {
    ctx.reply(ctx.session.language === 'uz'
        ? "Sizning balansingiz: 0 ta idish."
        : "Ваш баланс: 0 бутылей.");
});
bot.hears(['ℹ️ Biz haqimizda', 'ℹ️ О нас'], (ctx) => {
    ctx.reply(ctx.session.language === 'uz'
        ? "Syb - bu suv yetkazib berish xizmati. Biz sizga eng yaqin va sifatli suv ta'minotchilarini topishga yordam beramiz."
        : "Syb - это сервис доставки воды. Мы помогаем найти ближайших и качественных поставщиков воды.");
});
bot.hears(['📞 Administratorga aloqa', '📞 Связь с админом'], (ctx) => {
    ctx.reply(ctx.session.language === 'uz'
        ? "Savollaringiz bormi? @support_syb ga yozing."
        : "Есть вопросы? Пишите @support_syb.");
});
bot.on('message', (ctx) => {
    // If not in conversation, generic reply or ignore
    // ctx.reply('Type /start to begin');
});
bot.start();
console.log('Bot is running with onboarding...');
