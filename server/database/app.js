const express = require('express');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const port = 3030;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

const reviews_data = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'data', 'reviews.json'), 'utf8')
);

const dealerships_data = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'data', 'dealerships.json'), 'utf8')
);

const Reviews = require('./review');
const Dealerships = require('./dealership');

app.get('/', (req, res) => {
    res.send('Welcome to the Mongoose API');
});

app.get('/fetchReviews', async (req, res) => {
    try {
        const documents = await Reviews.find();
        res.json(documents);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching reviews' });
    }
});

app.get('/fetchReviews/dealer/:id', async (req, res) => {
    try {
        const documents = await Reviews.find({
            dealership: Number(req.params.id)
        });
        res.json(documents);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching reviews' });
    }
});

app.get('/fetchDealers', async (req, res) => {
    try {
        const documents = await Dealerships.find();
        res.json(documents);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching dealerships' });
    }
});

app.get('/fetchDealers/:state', async (req, res) => {
    try {
        const documents = await Dealerships.find({
            state: req.params.state
        });
        res.json(documents);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching dealerships' });
    }
});

app.get('/fetchDealer/:id', async (req, res) => {
    try {
        const document = await Dealerships.findOne({
            id: Number(req.params.id)
        });

        if (!document) {
            return res.status(404).json({ error: 'Dealer not found' });
        }

        res.json(document);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching dealer' });
    }
});

app.post('/insert_review', async (req, res) => {
    try {
        const latestReview = await Reviews.findOne().sort({ id: -1 });
        const newId = latestReview ? latestReview.id + 1 : 1;

        const review = new Reviews({
            id: newId,
            name: req.body.name,
            dealership: req.body.dealership,
            review: req.body.review,
            purchase: req.body.purchase,
            purchase_date: req.body.purchase_date,
            car_make: req.body.car_make,
            car_model: req.body.car_model,
            car_year: req.body.car_year
        });

        const savedReview = await review.save();
        res.json(savedReview);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error inserting review' });
    }
});

async function startServer() {
    try {
        const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017/dealershipsDB';

        await mongoose.connect(mongoUrl);

        console.log('MongoDB connected');

        await Reviews.deleteMany({});
        await Reviews.insertMany(reviews_data.reviews);

        await Dealerships.deleteMany({});
        await Dealerships.insertMany(dealerships_data.dealerships);

        console.log('Dealership and review data loaded');

        app.listen(port, '0.0.0.0', () => {
            console.log(`Server running on port ${port}`);
        });
    } catch (error) {
        console.error('Backend startup failed:', error);
        process.exit(1);
    }
}

startServer();
