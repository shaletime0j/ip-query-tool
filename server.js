const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 查询IP
app.get('/api/query/:ip', async (req, res) => {
    const ip = req.params.ip;
    
    try {
        const response = await axios.get(
            `http://ip-api.com/json/${ip}?fields=status,message,country,countryCode,regionName,city,isp`,
            { timeout: 10000 }
        );
        
        res.json(response.data);
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
});

// 批量查询
app.post('/api/query-batch', async (req, res) => {
    const { ips } = req.body;
    const results = [];
    
    for (const ip of ips) {
        try {
            const response = await axios.get(
                `http://ip-api.com/json/${ip}?fields=status,message,country,countryCode,regionName,city,isp`,
                { timeout: 10000 }
            );
            results.push({ ip, ...response.data });
        } catch (error) {
            results.push({
                ip,
                status: 'error',
                message: error.message
            });
        }
        // 延迟500ms避免请求过快
        await new Promise(r => setTimeout(r, 500));
    }
    
    res.json(results);
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});