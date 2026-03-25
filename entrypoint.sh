#!/bin/bash

cd /usr/share/nginx/html

sed -i -e 's,API_BASE_URL,'"$API_BASE_URL"',g' main*.js
sed -i -e 's,AUTH_BASE_URL,'"$AUTH_BASE_URL"',g' main*.js
sed -i -e 's,AUTH_CLIENT_ID,'"$AUTH_CLIENT_ID"',g' main*.js
sed -i -e 's,SALUD_BASE_URL,'"$SALUD_BASE_URL"',g' main*.js

sed -i "s#AUTH_SCOPE#$AUTH_SCOPE#g" main*.js

# reload nginx with changues
nginx -g 'daemon off;'
