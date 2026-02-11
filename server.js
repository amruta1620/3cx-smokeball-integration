const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Replace these with your actual 3CX server details
const THREE_CX_SERVER = 'https://ittpbx.3cx.com.au.local:5001';
const THREE_CX_API_KEY = 'U569ukMPORSOiFpu9hk2GvwdtxSLnSNMY';
const SMOKEBALL_API_KEY = 'xeXgQIkeW15fcHng0rZXf38W8tAtSo3D7ruDZ74p';

app.get('/api/sync', async (req, res) => {
    try {
        // Step 1: Get active calls from 3CX
        const threeCxResponse = await axios.get(
            `${THREE_CX_SERVER}/api/callcontrol/activecalls`, 
            {
                headers: {
                    'Authorization': `Bearer ${THREE_CX_AI_KE}`,
                    'Content-Type': 'application/json'
                },
                httpsAgent: new (require('https').Agent)({ rejectUnauthorized: false }) // only if self-signed SSL
            }
        );

        const activeCall = threeCxResponse.data[0];

        if (!activeCall) {
            return res.json({
                name: '-',
                phone: '-',
                email: '-',
                company: '-',
                matter: '-',
                lastContact: '-'
            });
        }

        const callerPhone = activeCall.callerId;

        // Step 2: Lookup caller in Smokeball
        const smokeballResponse = await axios.get(
            `https://stagingapi.smokeball.com.au/clients?phone=${encodeURIComponent(callerPhone)}`,
            {
                headers: {
                    'Authorization': `Bearer ${SMOKEBALL_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        const client = smokeballResponse.data[0] || {};

        res.json({
            name: client.name || '-',
            phone: callerPhone,
            email: client.email || '-',
            company: client.company || '-',
            matter: client.matter || '-',
            lastContact: client.lastContact || '-'
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ error: 'Integration failed' });
    }
});

app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});