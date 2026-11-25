// Chat setup. Values are copied unchanged from the original index.md.
function initEmbeddedMessaging() {
	try {
		embeddedservice_bootstrap.settings.language = 'en_US';

		embeddedservice_bootstrap.init(
			'00Dg800000Q6XIU',
			'Chat_support_channel',
			'https://orgfarm-2bce98631c.my.site.com/ESWChatsupportc1794337836950',
			{
				scrt2URL: 'https://orgfarm-2bce98631c.my.salesforce-scrt.com'
			}
		);
	} catch (err) {
		console.error('Error loading Embedded Messaging: ', err);
	}
}

// Starter messages for the topic cards. Returns and warranty are answered from the
// knowledge articles; the orders card leads into the agent's one-time-code verification.
var TOPIC_MESSAGES = {
	orders: 'I have a question about my order.',
	returns: 'I have a question about returns.',
	warranty: 'I have a question about my warranty.'
};

// "ORD-1234", "ord1234" or "1234" becomes "ORD-1234". Anything else is rejected.
function normalizeOrder(value) {
	var match = String(value || '').trim().toUpperCase().match(/^(?:ORD-?)?(\d{3,12})$/);
	return match ? 'ORD-' + match[1] : null;
}

function orderMessage(order) {
	return "I'd like to check on order " + order + '.';
}

(function () {
	var UNAVAILABLE = "Chat isn't available right now. Please call us instead.";
	var toastTimer;

	function toast(text) {
		var el = document.querySelector('[data-toast]');
		if (!el) { return; }
		el.textContent = text;
		el.hidden = false;
		clearTimeout(toastTimer);
		toastTimer = setTimeout(function () { el.hidden = true; }, 9000);
	}

	function chatApi() {
		var bootstrap = window.embeddedservice_bootstrap;
		var api = bootstrap && bootstrap.utilAPI;
		return api && typeof api.launchChat === 'function' ? api : null;
	}

	// If the page can't send the message for the customer, say what to type instead.
	function manualHint(message) {
		if (navigator.clipboard && navigator.clipboard.writeText) {
			navigator.clipboard.writeText(message).catch(function () {});
		}
		toast('Chat is open. Tell the assistant: ' + message);
	}

	// Opens the chat window, then sends an optional starter message as the customer.
	// The agent verifies the customer (emailed one-time code) before sharing order details.
	// No order data is ever read or shown on this page.
	function openChat(message) {
		var api = chatApi();
		if (!api) { return Promise.reject(new Error('unavailable')); }
		return Promise.resolve(api.launchChat()).then(function () {
			if (!message) { return; }
			if (typeof api.sendTextMessage !== 'function') {
				manualHint(message);
				return;
			}
			try {
				return Promise.resolve(api.sendTextMessage(message)).catch(function () { manualHint(message); });
			} catch (err) {
				manualHint(message);
			}
		});
	}

	function wireChatButtons() {
		document.querySelectorAll('[data-chat-button]').forEach(function (button) {
			button.addEventListener('click', function (event) {
				event.preventDefault();
				openChat().catch(function () { toast(UNAVAILABLE); });
			});
		});
	}

	// Topic cards are links to the Contact page, so they still work without JavaScript.
	function wireTopicCards() {
		document.querySelectorAll('[data-chat-topic]').forEach(function (card) {
			card.addEventListener('click', function (event) {
				var message = TOPIC_MESSAGES[card.getAttribute('data-chat-topic')];
				if (!message) { return; }
				event.preventDefault();
				openChat(message).catch(function () { toast(UNAVAILABLE); });
			});
		});
	}

	function wireOrderForm() {
		var form = document.querySelector('[data-order-form]');
		if (!form) { return; }
		var input = form.querySelector('input');
		var error = document.querySelector('[data-order-error]');

		form.addEventListener('submit', function (event) {
			event.preventDefault();
			error.hidden = true;
			var order = normalizeOrder(input.value);
			if (!order) {
				error.textContent = 'Enter your order number, like ORD-1234.';
				error.hidden = false;
				input.focus();
				return;
			}
			openChat(orderMessage(order)).catch(function () { toast(UNAVAILABLE); });
		});
	}

	document.addEventListener('DOMContentLoaded', function () {
		wireChatButtons();
		wireTopicCards();
		wireOrderForm();
	});
})();

if (typeof module !== 'undefined' && module.exports) {
	module.exports = { TOPIC_MESSAGES: TOPIC_MESSAGES, normalizeOrder: normalizeOrder, orderMessage: orderMessage };
}
