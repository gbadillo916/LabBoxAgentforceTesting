<html>
<script type='text/javascript'>
	function initEmbeddedMessaging() {
		try {
			embeddedservice_bootstrap.settings.language = 'en_US'; // For example, enter 'en' or 'en-US'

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
	};
</script>
<script type='text/javascript' src='https://orgfarm-2bce98631c.my.site.com/ESWChatsupportc1794337836950/assets/js/bootstrap.min.js' onload='initEmbeddedMessaging()'></script>

</html>
