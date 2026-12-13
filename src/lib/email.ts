type SendEmailInput = {
    to: string;
    subject: string;
    text: string;
    heading?: string;
    action?: {
        label: string;
        url: string;
    };
};

export async function sendEmail({
    to,
    subject,
    text,
    heading,
    action,
}: SendEmailInput) {
    const serviceId = process.env.EMAILJS_SERVICE_ID;
    const templateId = process.env.EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.EMAILJS_PUBLIC_KEY;
    const privateKey = process.env.EMAILJS_PRIVATE_KEY;

    if (!serviceId || !templateId || !publicKey) {
        console.log(`\nEmail to ${to}\nSubject: ${subject}\n\n${text}\n`);
        return;
    }

    const paragraphs = text
        .split("\n\n")
        .filter((paragraph) => paragraph !== action?.url);

    const response = await fetch(
        "https://api.emailjs.com/api/v1.0/email/send",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                service_id: serviceId,
                template_id: templateId,
                user_id: publicKey,
                accessToken: privateKey || undefined,
                template_params: {
                    to_email: to,
                    subject,
                    heading: heading ?? subject,
                    message: paragraphs.join("\n\n"),
                    paragraphs,
                    action_label: action?.label ?? "",
                    action_url: action?.url ?? "",
                    has_action: Boolean(action),
                },
            }),
        },
    );

    if (!response.ok) {
        const error = await response.text();

        throw new Error(`Could Not Send Email To ${to}: ${error}`);
    }
}
