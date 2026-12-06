require('dotenv').config();

const app = require('./app');
const connectdb = require('./db/db');

const PORT = 3000;

const startServer = async () => {
    try {
        await connectdb();

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

startServer();