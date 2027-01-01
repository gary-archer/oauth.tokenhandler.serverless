# Serverless Token Handler

The token handler provides cookie-secured API entry points for an SPA that run on a BFF domain:

- The SPA calls the authorization server via the OAuth Agent.
- The SPA makes API requests via the OAuth Proxy.

## Local Development Quick Start

Run the code sample from a terminal on Linux, macOS or Windows (with Git bash).  
The token handler uses  [Real World OAuth Development URLs](https://github.com/gary-archer/oauth.blog/blob/master/public/posts/oauth-domain-setup.mdx).  

### Prerequisites

Your local computer must have the following tools:

- Node.js 26+
- OpenSSL 3+

### Administrator Setup

You must use admin permissions to configure infrastructure before you run the code.  
First, add DNS entries to your `/etc/hosts` file:

```bash
127.0.0.1 localhost bfflocal.authsamples-dev.com
```

Then specify a secrets folder and create development certificates:

```bash
export SECRETS_FOLDER="$HOME/secrets"
mkdir -p "$SECRETS_FOLDER"
./certs/create.sh
```

Some clients may need to configure [HTTPS Trust](https://github.com/gary-archer/oauth.blog/blob/master/public/posts/developer-ssl-setup.mdx#configure-operating-system-trust) for the following SSL root certificate:

```text
./certs/authsamples-dev.ca.crt
```

You may also need to grant Node.js permissions to listen on port 444:

```bash
sudo setcap 'cap_net_bind_service=+ep' $(which node)
```

### Develop the Token Handler

Run a utility API that implements both the OAuth Agent and OAuth Proxy roles:

```bash
./start.sh
```

Then test the OAuth token and cookie lifecycle:

```bash
npm test
```

When prompted, install a UI test framework that can do browser logins:

```bash
npx playwright install-deps
npx playwright install
```

### Deploy the Token Handler

I run the following command to deploy the token handler for `bff.authsamples-dev.com`:

```bash
npm run deployDev
```

I run the following command to deploy the token handler for `bff.authsamples.com`:

```bash
npm run deploy
```
