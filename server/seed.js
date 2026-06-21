const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Movie = require('./models/Movie');
const Theatre = require('./models/Theatre');
const Show = require('./models/Show');
const User = require('./models/User');

dotenv.config();

const movies = [
  {
    title: 'Oppenheimer',
    poster: 'https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
    banner: 'https://image.tmdb.org/t/p/original/nb3xI8XI3w4pMVZ38VijbsyBqP4.jpg',
    description: 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb during World War II.',
    genre: ['Biography', 'Drama', 'History'],
    duration: 180,
    rating: 8.5,
    formats: ['2D', 'IMAX'],
    cast: ['Cillian Murphy', 'Emily Blunt', 'Matt Damon', 'Robert Downey Jr.', 'Florence Pugh'],
    status: 'now_showing',
    releaseDate: new Date('2023-07-21'),
  },
  {
    title: 'Spider-Man: Across the Spider-Verse',
    poster: 'https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg',
    banner: 'https://image.tmdb.org/t/p/original/4HodYYKEIsGOdinkGi2Ucz6X9i0.jpg',
    description: 'Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People charged with protecting its very existence.',
    genre: ['Animation', 'Action', 'Adventure'],
    duration: 140,
    rating: 8.7,
    formats: ['2D', '3D', 'IMAX'],
    cast: ['Shameik Moore', 'Hailee Steinfeld', 'Brian Tyree Henry', 'Oscar Isaac'],
    status: 'now_showing',
    releaseDate: new Date('2023-06-02'),
  },
  {
    title: 'Jawan',
    poster: 'https://image.tmdb.org/t/p/w500/iQ7v94ChJxv1zYjz84xWzQXGt4M.jpg',
    banner: 'https://image.tmdb.org/t/p/original/snieYJx1MwipToIgTrkO0YvBQjT.jpg',
    description: 'A man driven by a personal vendetta against a ruthless businessman undertakes a thrilling journey, taking the law into his own hands.',
    genre: ['Action', 'Thriller'],
    duration: 169,
    rating: 7.2,
    formats: ['2D', '3D'],
    cast: ['Shah Rukh Khan', 'Nayanthara', 'Vijay Sethupathi', 'Deepika Padukone'],
    status: 'now_showing',
    releaseDate: new Date('2023-09-07'),
  },
  {
    title: 'Pathaan',
    poster: 'https://image.tmdb.org/t/p/w500/lJJ0b6M4Vz5h2JR1AHxJp43RiOO.jpg',
    banner: 'https://image.tmdb.org/t/p/original/7rgFQsQHBjh32D25Azq4KJ9HcXN.jpg',
    description: 'An Indian spy takes on a ruthless mercenary who plans to release a deadly virus against India.',
    genre: ['Action', 'Thriller'],
    duration: 146,
    rating: 6.5,
    formats: ['2D', '3D', 'IMAX'],
    cast: ['Shah Rukh Khan', 'Deepika Padukone', 'John Abraham'],
    status: 'now_showing',
    releaseDate: new Date('2023-01-25'),
  },
  {
    title: 'Animal',
    poster: 'https://image.tmdb.org/t/p/w500/sXsGvD5nyoO2Df9d0Fp1mJ0Ff7M.jpg',
    banner: 'https://image.tmdb.org/t/p/original/dHVCn3KWSK3MqgEza2FEN2i4OoL.jpg',
    description: 'The story of a son who goes to any lengths to protect his father, even if it means losing himself in the process.',
    genre: ['Action', 'Drama', 'Thriller'],
    duration: 201,
    rating: 6.8,
    formats: ['2D', '3D', 'IMAX'],
    cast: ['Ranbir Kapoor', 'Anil Kapoor', 'Bobby Deol', 'Rashmika Mandanna'],
    status: 'now_showing',
    releaseDate: new Date('2023-12-01'),
  },
  {
    title: 'Dune: Part Two',
    poster: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
    banner: 'https://image.tmdb.org/t/p/original/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg',
    description: 'Paul Atreides unites with the Fremen while on a warpath of revenge against the conspirators who destroyed his family.',
    genre: ['Sci-Fi', 'Adventure', 'Drama'],
    duration: 166,
    rating: 8.8,
    formats: ['2D', 'IMAX', 'IMAX 3D'],
    cast: ['Timothée Chalamet', 'Zendaya', 'Austin Butler', 'Florence Pugh'],
    status: 'coming_soon',
    releaseDate: new Date('2024-03-01'),
  },
  {
    title: 'Kung Fu Panda 4',
    poster: 'https://image.tmdb.org/t/p/w500/kDp1vUBnMpe8ak4rjgl3cLELqjU.jpg',
    banner: 'https://image.tmdb.org/t/p/original/kYgQzzjNis5jJalYtIHgrom0gOx.jpg',
    description: 'Po must train a new warrior when he is chosen to become the Spiritual Leader of the Valley of Peace.',
    genre: ['Animation', 'Comedy', 'Family'],
    duration: 94,
    rating: 7.0,
    formats: ['2D', '3D'],
    cast: ['Jack Black', 'Awkwafina', 'Viola Davis', 'Dustin Hoffman'],
    status: 'coming_soon',
    releaseDate: new Date('2024-03-29'),
  },
  {
    title: 'Deadpool & Wolverine',
    poster: 'https://image.tmdb.org/t/p/w500/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg',
    banner: 'https://image.tmdb.org/t/p/original/yDHYTfA3R0jFYba16jBB1ef8oIt.jpg',
    description: 'Deadpool is recruited by the TVA to help save the Multiverse from a mysterious threat.',
    genre: ['Action', 'Comedy', 'Sci-Fi'],
    duration: 128,
    rating: 7.8,
    formats: ['2D', '3D', 'IMAX'],
    cast: ['Ryan Reynolds', 'Hugh Jackman', 'Emma Corrin', 'Matthew Macfadyen'],
    status: 'coming_soon',
    releaseDate: new Date('2024-07-26'),
  },
  {
    title: 'Interstellar',
    poster: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    banner: 'https://image.tmdb.org/t/p/original/xJHokMbljvjADYdit5fK1Dho0Xx.jpg',
    description: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
    genre: ['Sci-Fi', 'Drama', 'Adventure'],
    duration: 169,
    rating: 8.6,
    formats: ['2D', 'IMAX'],
    cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain', 'Michael Caine'],
    status: 'now_showing',
    releaseDate: new Date('2014-11-07'),
  },
  {
    title: 'The Dark Knight',
    poster: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911BTUgMe1nF1iD.jpg',
    banner: 'https://image.tmdb.org/t/p/original/nMKdUUepR0i5zn0y1T4CsSB5ez.jpg',
    description: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological tests of his ability to fight injustice.',
    genre: ['Action', 'Crime', 'Drama'],
    duration: 152,
    rating: 9.0,
    formats: ['2D', 'IMAX'],
    cast: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart', 'Michael Caine'],
    status: 'now_showing',
    releaseDate: new Date('2008-07-16'),
  },
  {
    title: 'Inception',
    poster: 'https://image.tmdb.org/t/p/w500/ljsZTbVsrQSqZgWeep2B1QiDKuh.jpg',
    banner: 'https://image.tmdb.org/t/p/original/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg',
    description: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.',
    genre: ['Sci-Fi', 'Action', 'Thriller'],
    duration: 148,
    rating: 8.8,
    formats: ['2D', 'IMAX'],
    cast: ['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Elliot Page', 'Tom Hardy'],
    status: 'now_showing',
    releaseDate: new Date('2010-07-15'),
  },
  {
    title: 'Pushpa 2: The Rule',
    poster: 'https://image.tmdb.org/t/p/w500/2OHpydHbOF3x4lqoOjFp1eLlLGi.jpg',
    banner: 'https://image.tmdb.org/t/p/original/t3In5uVlb5LwxSmDhFoMxfx96LU.jpg',
    description: 'The rule of Pushpa Raj continues as he faces off against SP Bhanwar Singh Shekhawat in an epic battle for dominance.',
    genre: ['Action', 'Drama', 'Thriller'],
    duration: 200,
    rating: 7.5,
    formats: ['2D', '3D', 'IMAX'],
    cast: ['Allu Arjun', 'Rashmika Mandanna', 'Fahadh Faasil'],
    status: 'now_showing',
    releaseDate: new Date('2024-12-05'),
  },
  {
    title: 'Stree 2',
    poster: 'https://image.tmdb.org/t/p/w500/imA9Y8deFK73MGcF62zFnV3YGj0.jpg',
    banner: 'https://image.tmdb.org/t/p/original/uVmFsYiQ8ePmEZ3dSFMiYFjLPGC.jpg',
    description: 'The town of Chanderi is haunted again, this time by a new entity called Sarkata. Vicky and his friends must save the town once more.',
    genre: ['Horror', 'Comedy'],
    duration: 150,
    rating: 7.3,
    formats: ['2D', '3D'],
    cast: ['Rajkummar Rao', 'Shraddha Kapoor', 'Pankaj Tripathi', 'Aparshakti Khurana'],
    status: 'now_showing',
    releaseDate: new Date('2024-08-15'),
  },
  {
    title: 'Fight Club',
    poster: 'https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
    banner: 'https://image.tmdb.org/t/p/original/rrWp1NcI6Fk2J9B5PjbH1bD2DvO.jpg',
    description: 'An insomniac office worker and a devil-may-care soap maker form an underground fight club that evolves into much more.',
    genre: ['Drama', 'Thriller'],
    duration: 139,
    rating: 8.8,
    formats: ['2D'],
    cast: ['Brad Pitt', 'Edward Norton', 'Helena Bonham Carter'],
    status: 'coming_soon',
    releaseDate: new Date('1999-10-15'),
  },
  {
    title: 'Avengers: Endgame',
    poster: 'https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg',
    banner: 'https://image.tmdb.org/t/p/original/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg',
    description: "After the devastating events of Infinity War, the remaining Avengers assemble once more to reverse Thanos' actions and restore balance to the universe.",
    genre: ['Action', 'Sci-Fi', 'Adventure'],
    duration: 181,
    rating: 8.4,
    formats: ['2D', '3D', 'IMAX'],
    cast: ['Robert Downey Jr.', 'Chris Evans', 'Mark Ruffalo', 'Chris Hemsworth', 'Scarlett Johansson'],
    status: 'coming_soon',
    releaseDate: new Date('2019-04-26'),
  },
];

const theatres = [
  {
    name: 'PVR Phoenix Marketcity',
    location: {
      address: 'Phoenix Marketcity, LBS Road, Kurla West',
      city: 'Mumbai',
      state: 'Maharashtra',
    },
    screens: [
      { name: 'Screen 1' },
      { name: 'Screen 2' },
      { name: 'Screen 3' },
    ],
    basePrice: 200,
  },
  {
    name: 'INOX R-City Mall',
    location: {
      address: 'R-City Mall, Ghatkopar West',
      city: 'Mumbai',
      state: 'Maharashtra',
    },
    screens: [
      { name: 'Screen A' },
      { name: 'Screen B' },
    ],
    basePrice: 180,
  },
  {
    name: 'Carnival Cinemas',
    location: {
      address: 'High Street Phoenix, Lower Parel',
      city: 'Mumbai',
      state: 'Maharashtra',
    },
    screens: [
      { name: 'Screen 1' },
      { name: 'Screen 2' },
    ],
    basePrice: 220,
  },
  {
    name: 'E-Square Elante',
    location: {
      address: 'Elante Mall, Phase 1, Industrial Area Phase 1',
      city: 'Chandigarh',
      state: 'Chandigarh',
    },
    screens: [
      { name: 'Screen 1' },
      { name: 'Screen 2' },
      { name: 'Screen 3' },
    ],
    basePrice: 150,
  },
];

function generateDates(count) {
  const dates = [];
  const today = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
}

function generateTimeSlots() {
  return ['10:00', '13:00', '16:00', '19:00', '22:00'];
}

function generateSeatStatus() {
  const status = new Map();
  const rows = 'ABCDEFGHIJKLM';
  for (const row of rows) {
    for (let col = 1; col <= 12; col++) {
      const seatId = `${row}${col}`;
      const rand = Math.random();
      status.set(seatId, rand < 0.15 ? 'occupied' : 'available');
    }
  }
  return status;
}

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected for seeding');

    // Clear existing data
    await Movie.deleteMany({});
    await Theatre.deleteMany({});
    await Show.deleteMany({});
    await User.deleteMany({});

    console.log('Cleared existing data');

    // Seed movies
    const createdMovies = await Movie.insertMany(movies);
    console.log(`Seeded ${createdMovies.length} movies`);

    // Seed theatres
    const createdTheatres = await Theatre.insertMany(theatres);
    console.log(`Seeded ${createdTheatres.length} theatres`);

    // Seed demo user
    const demoUser = await User.create({
      name: 'Demo User',
      email: 'demo@example.com',
      password: 'password123',
    });
    console.log(`Created demo user: ${demoUser.email} / password123`);

    // Seed shows
    const dates = generateDates(7);
    const times = generateTimeSlots();
    const formats = ['2D', '3D', 'IMAX'];
    const showDocs = [];

    for (const movie of createdMovies) {
      if (movie.status !== 'now_showing') continue;

      for (const theatre of createdTheatres) {
        for (let si = 0; si < Math.min(2, theatre.screens.length); si++) {
          for (const date of dates.slice(0, 5)) {
            for (const time of times) {
              const format = formats[Math.floor(Math.random() * formats.length)];
              if (!movie.formats.includes(format)) continue;

              const price = theatre.basePrice + (format === 'IMAX' ? 100 : format === '3D' ? 50 : 0);

              showDocs.push({
                movieId: movie._id,
                theatreId: theatre._id,
                screenIndex: si,
                date,
                time,
                format,
                price,
                seatStatus: generateSeatStatus(),
              });
            }
          }
        }
      }
    }

    if (showDocs.length > 0) {
      await Show.insertMany(showDocs);
      console.log(`Seeded ${showDocs.length} shows`);
    }

    console.log('\nSeeding complete!');
    console.log('Demo credentials: demo@example.com / password123');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seed();
