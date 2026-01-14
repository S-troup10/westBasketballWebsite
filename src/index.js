//re_3i9DktHX_4o8H79k5ao1HiZjFri5tkAsa

import { DurableObject } from 'cloudflare:workers';

/**
 * Durable Object (optional for your current needs)
 * Keeping it here so your template still works.
 */
export class MyDurableObject extends DurableObject {
	async sayHello(name) {
		return `Hello, ${name}!`;
	}
}

export default {
	async fetch(request, env, ctx) {
		const url = new URL(request.url);

		// ---- CORS ----
		const corsHeaders = {
			'Access-Control-Allow-Origin': '*',
			'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS',
			'Access-Control-Allow-Headers': 'Content-Type, X-Password',
		};

		// Preflight
		if (request.method === 'OPTIONS') {
			return new Response(null, { headers: corsHeaders });
		}

		const CONTENT_KEY = 'site-content';

		// =================================================
		// GET /content → serve site JSON (public)
		// =================================================
		if (request.method === 'GET' && url.pathname === '/content') {
			const raw = await env.CONTENT_KV.get(CONTENT_KEY);

			const content = raw ? JSON.parse(raw) : { sections: [] }; // fallback default

			return new Response(JSON.stringify(content), {
				headers: { ...corsHeaders, 'Content-Type': 'application/json' },
			});
		}

		// =================================================
		// PUT /content → update site JSON (password protected)
		// =================================================
		if (request.method === 'PUT' && url.pathname === '/content') {
			const pw = request.headers.get('X-Password') || '';
			if (!pw || pw !== env.ADMIN_PASSWORD) {
				return new Response('Unauthorized', { status: 401, headers: corsHeaders });
			}

			const text = await request.text();

			// validate JSON
			try {
				JSON.parse(text);
			} catch {
				return new Response('Invalid JSON', { status: 400, headers: corsHeaders });
			}

			await env.CONTENT_KV.put(CONTENT_KEY, text);

			return new Response('OK', { headers: corsHeaders });
		}

		// =================================================
		// POST /auth → validate password
		// =================================================
		if (request.method === 'POST' && url.pathname === '/auth') {
			let data;
			try {
				data = await request.json();
			} catch {
				return new Response('Invalid JSON', { status: 400, headers: corsHeaders });
			}

			if (data.password !== env.ADMIN_PASSWORD) {
				return new Response('Unauthorized', { status: 401, headers: corsHeaders });
			}
			return new Response('OK', { status: 200, headers: corsHeaders });
		}

		// =================================================
		// GET /content → serve site JSON
		// =================================================
		if (request.method === 'GET' && url.pathname === '/content') {
			const raw = await env.CONTENT_KV.get('site-content');

			const content = raw
				? JSON.parse(raw)
				: {
						hero: {
							title: 'My Website',
							subtitle: 'Edit this later',
						},
						about: {
							text: 'Initial site content goes here.',
						},
				  };

			return new Response(JSON.stringify(content), {
				headers: {
					...corsHeaders,
					'Content-Type': 'application/json',
				},
			});
		}

		// =================================================
		// POST /contact  → send email
		// =================================================
		if (request.method === 'POST' && url.pathname === '/contact') {
			let data;

			try {
				data = await request.json();
			} catch {
				return new Response('Invalid JSON', { status: 400, headers: corsHeaders });
			}

			const name = String(data?.name ?? '').trim();
			const email = String(data?.email ?? '').trim();
			const message = String(data?.message ?? '').trim();

			if (!name || !email || !message) {
				return new Response('Missing fields', { status: 400, headers: corsHeaders });
			}

			if (message.length > 4000) {
				return new Response('Message too long', { status: 400, headers: corsHeaders });
			}

			// Anti header-injection
			if (email.includes('\n') || email.includes('\r')) {
				return new Response('Invalid email', { status: 400, headers: corsHeaders });
			}

			await sendEmail(env, {
				to: 'westbasketballclubnewcastle@gmail.com',
				subject: 'New contact form submission',
				content: `Name: ${name}\nEmail: ${email}\n\n${message}`,
			});

			return new Response('OK', { headers: corsHeaders });
		}

		return new Response('Not found', { status: 404, headers: corsHeaders });
	},
};

async function sendEmail(env, { to, subject, content }) {
	if (!env.RESEND_API_KEY) {
		throw new Error('Missing RESEND_API_KEY secret');
	}

	// NOTE:
	// - "onboarding@resend.dev" works for initial testing in many cases.
	// - For best deliverability, add/verify your own domain in Resend and change this.
	const from = 'West Basketball Website <onboarding@resend.dev>';

	const res = await fetch('https://api.resend.com/emails', {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${env.RESEND_API_KEY}`,
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({
			from,
			to: [to],
			subject,
			text: content,
			// Optional: set reply-to so you can reply directly to the sender
			// reply_to: email,
		}),
	});

	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Email failed (${res.status}): ${text}`);
	}
}

function checkPassword(request, env) {
	const password = request.headers.get('X-Password');
	if (!password || password !== env.ADMIN_PASSWORD) {
		return new Response('Unauthorized', { status: 401 });
	}
	return null; // OK
}
