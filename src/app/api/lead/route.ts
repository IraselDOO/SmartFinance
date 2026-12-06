import { NextResponse } from "next/server";

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function cleanText(value: unknown, maxLength = 200): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

interface SanitizedAttribution {
  pagePath: string;
  landingPage: string;
  referrer: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
}

function sanitizeAttribution(raw: unknown): SanitizedAttribution | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  const pagePath = cleanText(obj.pagePath, 200);
  const landingPage = cleanText(obj.landingPage, 200);
  const referrer = cleanText(obj.referrer, 200);
  const utmSource = cleanText(obj.utmSource, 120);
  const utmMedium = cleanText(obj.utmMedium, 120);
  const utmCampaign = cleanText(obj.utmCampaign, 120);

  if (!pagePath && !landingPage && !referrer && !utmSource && !utmMedium && !utmCampaign) {
    return null;
  }

  return { pagePath, landingPage, referrer, utmSource, utmMedium, utmCampaign };
}

function formatAttributionLines(attr: SanitizedAttribution | null): string {
  if (!attr) {
    return "";
  }

  const lines: string[] = [];
  if (attr.pagePath) {
    const landingSuffix =
      attr.landingPage && attr.landingPage !== attr.pagePath
        ? ` (вход: ${escapeHtml(attr.landingPage)})`
        : "";
    lines.push(`📍 <b>Страница:</b> ${escapeHtml(attr.pagePath)}${landingSuffix}`);
  } else if (attr.landingPage) {
    lines.push(`📍 <b>Страница входа:</b> ${escapeHtml(attr.landingPage)}`);
  }

  let sourceLabel = "Прямой заход";
  if (attr.utmSource || attr.utmMedium || attr.utmCampaign) {
    const base = [attr.utmSource || "(not set)", attr.utmMedium || "(not set)"].join(" / ");
    sourceLabel = attr.utmCampaign ? `${base} (${attr.utmCampaign})` : base;
  } else if (attr.referrer) {
    sourceLabel = attr.referrer;
  }
  lines.push(`🔗 <b>Источник:</b> ${escapeHtml(sourceLabel)}`);

  return lines.join("\n");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, contact, service, message, locale, attribution } = body;

    if (!name || !contact) {
      return NextResponse.json(
        { error: "Пожалуйста, укажите имя и контакты для связи" },
        { status: 400 }
      );
    }

    const langLabels: Record<string, string> = {
      me: "Crnogorski (ME)",
      sq: "Shqip (SQ)",
      en: "English (EN)",
      ru: "Русский (RU)",
    };

    const sanitizedAttr = sanitizeAttribution(attribution);
    const leadInfo = {
      name: String(name).trim(),
      contact: String(contact).trim(),
      service: service ? String(service).trim() : "Общая консультация",
      message: message ? String(message).trim() : "-",
      lang: locale && langLabels[locale] ? langLabels[locale] : "Не указан",
      date: new Date().toLocaleString("ru-RU", { timeZone: "Europe/Podgorica" }),
      attribution: sanitizedAttr,
    };

    const tgToken = process.env.TELEGRAM_BOT_TOKEN;
    const tgChatId = process.env.TELEGRAM_CHAT_ID;

    if (tgToken && tgChatId) {
      const attrLines = formatAttributionLines(sanitizedAttr);
      const tgText =
        `🔔 <b>Новая заявка с сайта Smart Finance</b>\n\n` +
        `👤 <b>Имя:</b> ${escapeHtml(leadInfo.name)}\n` +
        `📱 <b>Контакт:</b> ${escapeHtml(leadInfo.contact)}\n` +
        `💼 <b>Услуга:</b> ${escapeHtml(leadInfo.service)}\n` +
        `🌐 <b>Язык сайта:</b> ${escapeHtml(leadInfo.lang)}\n` +
        `💬 <b>Сообщение:</b> ${escapeHtml(leadInfo.message)}\n` +
        (attrLines ? `${attrLines}\n` : "") +
        `🕒 <b>Время (Черногория):</b> ${escapeHtml(leadInfo.date)}`;

      try {
        await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: tgChatId,
            text: tgText,
            parse_mode: "HTML",
          }),
        });
      } catch (tgError) {
        console.error("Ошибка отправки в Telegram:", tgError);
      }
    } else {
      console.log("ℹ️ [Lead Received - Telegram not configured]:", leadInfo);
    }

    console.log("✅ Успешно получена заявка от:", leadInfo.name, leadInfo.contact);

    return NextResponse.json({
      success: true,
      message: "Заявка успешно принята! Мы свяжемся с вами в ближайшее время.",
    });
  } catch (err: any) {
    console.error("API Error:", err);
    return NextResponse.json(
      { error: "Внутренняя ошибка сервера. Пожалуйста, напишите нам напрямую в мессенджер." },
      { status: 500 }
    );
  }
}
