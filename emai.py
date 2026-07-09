import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
import sys
import traceback

# Mock functions for testing
def mysql_func(query):
    print(f"[DB] {query}")

class MockSlackClient:
    def chat_postMessage(self, channel, text):
        print(f"[SLACK] Channel {channel}: {text}")

client = MockSlackClient()

def send_email(email_data):
    # Email details for Viber messages
    print(email_data)

    smtp_server = 'mail.intra.rakuten.co.jp'
    smtp_port = 587  # or 465 for SSL
    username = 'sv-exch-noc-sendmail@rakuten.com'
    password = 'HVkVk5uc!9TaASYf8RKMYa#x#h32rnF#'
    from_addr = 'sv-exch-noc-sendmail@rakuten.com'
    #to_recipients = ['sandeep.n@rakuten.com']
    #cc_recipients = ['sandeep.n@rakuten.com']
    to_recipients = ['ar-vishwa.j@rakuten.com']
    cc_recipients = ['ar-u.manuja@rakuten.com']

    for row in email_data:
        message_text = row[0]

        subject = "Voice Orb: New Viber Message Detected"

        msg = MIMEMultipart('html')
        msg['From'] = from_addr
        msg['To'] = ', '.join(to_recipients)
        msg['Cc'] = ', '.join(cc_recipients)
        msg['Subject'] = subject

        html = f"""
        <html>
            <head></head>
            <body>
                <div style="font-family:Segoe UI, Arial, sans-serif; font-size:14px; color:#222; line-height:1.6;">
                    <p>Hello Team,</p>

                    <p>A new Viber message has been detected by Voice Orb.</p>

                    <p><strong>Detected message:</strong><br>{message_text}</p>

                    <p>Please review the latest Viber conversation at your earliest convenience.</p>

                    <p style="color:#666;">Note: This is an automated voice email notification from Voice Orb.</p>

                    <p>
                        Regards,<br>
                        SSG 24X7 Team
                    </p>
                </div>
            </body>
        </html>
        """

        msg.attach(MIMEText(html, 'html'))
        recipients = to_recipients + cc_recipients
        server = None

        try:
            server = smtplib.SMTP(smtp_server, smtp_port)
            server.starttls()
            server.login(username, password)
            text = msg.as_string()
            server.sendmail(from_addr, recipients, text)

            print("Email sent successfully!")

            client.chat_postMessage(
                channel="",
                text=f"Voice Orb notification email sent successfully for message: {message_text}"
            )

        except smtplib.SMTPAuthenticationError as e:
            print(f"Failed to send email: Authentication error - {e.smtp_code} {e.smtp_error}")
        except Exception as e:
            print(f"Failed to send email: {e}")
        finally:
            if server:
                try:
                    server.quit()
                except:
                    pass

def send_voice_notification(subject, body, success=True, send_email=True):
    """Send email notification for voice events"""
    if not send_email:
        print(f"Voice notification (no email): {subject} - {'Success' if success else 'Failed'}")
        return

    smtp_server = 'mail.intra.rakuten.co.jp'
    smtp_port = 587
    username = 'sv-exch-noc-sendmail@rakuten.com'
    password = 'HVkVk5uc!9TaASYf8RKMYa#x#h32rnF#'
    from_addr = 'sv-exch-noc-sendmail@rakuten.com'
    to_recipients = ['ar-vishwa.j@rakuten.com']
    cc_recipients = ['nandeesh.ps@rakuten.com']

    msg = MIMEMultipart('html')
    msg['From'] = from_addr
    msg['To'] = ', '.join(to_recipients)
    msg['Cc'] = ', '.join(cc_recipients)
    msg['Subject'] = f"Voice Orb: {subject}"

    html = f"""<html>
        <head></head>
        <body><p style="font-family:Yu Gothic;font-size:16px;">
        {'✅' if success else '❌'} {subject}<br><br>
        {body.replace(chr(10), '<br>')}<br><br>
        <span style="background-color:gray">Note: This is an automated notification from Voice Orb Please have look the viber chat.</span>
        </p></body>
    </html>"""

    msg.attach(MIMEText(html, 'html'))
    recipients = to_recipients + cc_recipients
    server = None

    try:
        server = smtplib.SMTP(smtp_server, smtp_port)
        server.starttls()
        server.login(username, password)
        text = msg.as_string()
        server.sendmail(from_addr, recipients, text)
        print(f"Voice notification email sent: {subject}")
    except Exception as e:
        print(f"Failed to send voice notification: {e}")
        traceback.print_exc()
    finally:
        if server:
            try:
                server.quit()
            except Exception:
                pass

# Test call
if __name__ == "__main__":
    if len(sys.argv) > 1:
        # Command line mode for voice notifications
        if sys.argv[1] == "voice":
            if len(sys.argv) >= 5:
                success = sys.argv[2].lower() == "success"
                subject = sys.argv[3]
                send_email = sys.argv[4].lower() == "true"
                body = " ".join(sys.argv[5:]) if len(sys.argv) > 5 else ""
                send_voice_notification(subject, body, success, send_email)
            else:
                print("Usage: python emai.py voice <success|fail> <subject> <send_email|true|false> [body]")
        else:
            print("Unknown command. Use 'voice' for voice notifications.")
    else:
        # Test data for Viber messages
        test_data = [
            ["Voice alert received. Please review the latest Viber message."],
            ["Voice announcement failed. Please check the Viber chat manually."]
        ]
        send_email(test_data)
