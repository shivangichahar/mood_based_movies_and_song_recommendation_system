// ===============================
// CONFIGURATION
// ===============================
// OMDB integration removed per user preference — using local dataset only

// YouTube Data API key helpers
function getYouTubeKey() {
    try {
        const k = localStorage.getItem('YOUTUBE_API_KEY');
        return k && k.trim().length > 0 ? k.trim() : null;
    } catch (e) {
        return null;
    }
}

function saveYouTubeKey(key) {
    try {
        if (key && key.trim().length > 0) {
            localStorage.setItem('YOUTUBE_API_KEY', key.trim());
            return true;
        }
        localStorage.removeItem('YOUTUBE_API_KEY');
        return false;
    } catch (e) {
        console.error('Could not save YouTube key', e);
        return false;
    }
}

// Query YouTube Data API for best-match video id (returns string or null)
async function getYouTubeVideoId(query) {
    const key = getYouTubeKey();
    if (!key) return null;

    try {
        const params = new URLSearchParams({
            part: 'snippet',
            q: query,
            type: 'video',
            maxResults: '1',
            key: key
        });

        const url = `https://www.googleapis.com/youtube/v3/search?${params.toString()}`;
        const res = await fetch(url);
        const data = await res.json();

        if (!res.ok) {
            console.warn('YouTube API error', data);
            // If API key invalid or quota exceeded, prompt user to update key
            if (data && data.error && data.error.message) {
                showYouTubeKeyPrompt(data.error.message);
            }
            return null;
        }

        if (data.items && data.items.length > 0 && data.items[0].id && data.items[0].id.videoId) {
            return data.items[0].id.videoId;
        }

        return null;
    } catch (err) {
        console.error('Error fetching from YouTube Data API', err);
        return null;
    }
}

function showYouTubeKeyPrompt(message) {
    // Don't auto-open the settings modal. Mark the Settings button so the user can open it manually.
    console.warn('YouTube API warning:', message);
    try {
        const btn = document.getElementById('settingsBtn');
        if (btn) {
            btn.classList.add('needs-key');
            btn.title = (message || 'YouTube API key required') + ' — Click to open Settings';
            // Add a small badge if not already present
            if (!document.getElementById('settingsKeyBadge')) {
                const span = document.createElement('span');
                span.id = 'settingsKeyBadge';
                span.className = 'badge-key';
                span.textContent = '!';
                span.style.cssText = 'background:#ff3b30;color:#fff;border-radius:50%;padding:2px 6px;margin-left:6px;font-weight:700;';
                btn.appendChild(span);
            }
        }
    } catch (e) { /* ignore */ }
}

// Comprehensive dataset with local fallback movies
const localData = {
    moods: {
        happy: {
            songs: [
                { title: "Happy", artist: "Pharrell Williams", lang: "English" },
                { title: "Walking On Sunshine", artist: "Katrina & The Waves", lang: "English" },
                { title: "Good as Hell", artist: "Lizzo", lang: "English" },
                { title: "Can't Stop The Feeling", artist: "Justin Timberlake", lang: "English" },
                { title: "Zingaat", artist: "Ajay-Atul", lang: "Hindi" },
                { title: "Dil Dhadakne Do", artist: "Priyanka Chopra", lang: "Hindi" },
                { title: "Uptown Funk", artist: "Mark Ronson ft. Bruno Mars", lang: "English" },
                { title: "Don't Worry Be Happy", artist: "Bobby McFerrin", lang: "English" },
                { title: "Best Day of My Life", artist: "American Authors", lang: "English" },
                { title: "Levitating", artist: "Dua Lipa", lang: "English" },
                { title: "Badtameez Dil", artist: "Benny Dayal", lang: "Hindi" },
                { title: "Senorita", artist: "Shawn Mendes & Camila Cabello", lang: "English" }
            ],
            movieTitles: ["The Grand Budapest Hotel", "Amélie", "Paddington", "3 Idiots", "The Intouchables", "La La Land", "Coco", "Zindagi Na Milegi Dobara", "The Secret Life of Walter Mitty"],
            movies: [
                { Title: "The Grand Budapest Hotel", Year: "2014", Rated: "R", Runtime: "99 min", Genre: "Adventure, Comedy, Crime", Director: "Wes Anderson", Actors: "Ralph Fiennes, F. Murray Abraham, Mathieu Amalric", Plot: "A writer encounters the owner of an aging high-class hotel, who tells him of his early years serving as a lobby boy in the hotel's glorious years under an exceptional concierge.", Poster: "https://m.media-amazon.com/images/M/MV5BMzM5NjUxOTEyMl5BMl5BanBnXkFtZTgwNjEyMDM0MDE@._V1_SX300.jpg", imdbRating: "8.1" },
                { Title: "Amélie", Year: "2001", Rated: "R", Runtime: "122 min", Genre: "Comedy, Romance", Director: "Jean-Pierre Jeunet", Actors: "Audrey Tautou, Mathieu Kassovitz", Plot: "Amélie is an innocent and naive girl in Paris with her own sense of justice. She decides to help those around her and, along the way, discovers love.", Poster: "https://m.media-amazon.com/images/M/MV5BNDg4NjM1YjMtYmNhZC00MjM0LWFiZmYtNGY1YjA3MzZmODc5XkEyXkFqcGdeQXVyNDk3NzU2MTQ@._V1_SX300.jpg", imdbRating: "8.3" },
                { Title: "Paddington", Year: "2014", Rated: "PG", Runtime: "95 min", Genre: "Adventure, Comedy, Family", Director: "Paul King", Actors: "Hugh Bonneville, Sally Hawkins, Julie Walters", Plot: "A young Peruvian bear travels to London in search of a home. Finding himself lost and alone at Paddington Station, he meets the kindly Brown family.", Poster: "https://m.media-amazon.com/images/M/MV5BMTAxOTMwOTkwNDZeQTJeQWpwZ15BbWU4MDEyMTI1NjMx._V1_SX300.jpg", imdbRating: "7.3" },
                { Title: "3 Idiots", Year: "2009", Rated: "PG-13", Runtime: "170 min", Genre: "Comedy, Drama", Director: "Rajkumar Hirani", Actors: "Aamir Khan, Madhavan, Mona Singh", Plot: "Two friends are searching for their long lost companion. They revisit their college days and recall the memories of their friend who inspired them.", Poster: "https://m.media-amazon.com/images/M/MV5BNTkyOGVjMGEtNmQzZi00NzFlLTlhOWQtODYyMDc2ZGJmYzFhXkEyXkFqcGdeQXVyNjU0OTQ0OTY@._V1_SX300.jpg", imdbRating: "8.4" },
                { Title: "La La Land", Year: "2016", Rated: "PG-13", Runtime: "128 min", Genre: "Comedy, Drama, Music, Romance", Director: "Damien Chazelle", Actors: "Ryan Gosling, Emma Stone", Plot: "While navigating their careers in Los Angeles, a pianist and an actress fall in love while attempting to reconcile their aspirations for the future.", Poster: "https://m.media-amazon.com/images/M/MV5BMzUzNDM2NzM2MV5BMl5BanBnXkFtZTgwNTM3NTg4OTE@._V1_SX300.jpg", imdbRating: "8.0" },
                { Title: "Coco", Year: "2017", Rated: "PG", Runtime: "105 min", Genre: "Animation, Adventure, Family", Director: "Lee Unkrich, Adrian Molina", Actors: "Anthony Gonzalez, Gael García Bernal", Plot: "Aspiring musician Miguel confronts his family's ancestral ban on music, entering the Land of the Dead to find his great-great-grandfather.", Poster: "https://m.media-amazon.com/images/M/MV5BYjQ5NjM0Y2YtNjZkNC00ZDhkLWJjMWItN2QyNzFkMDE3ZjAxXkEyXkFqcGdeQXVyODIxMzk5NjA@._V1_SX300.jpg", imdbRating: "8.4" }
            ]
        },
        sad: {
            songs: [
                { title: "Someone Like You", artist: "Adele", lang: "English" },
                { title: "Fix You", artist: "Coldplay", lang: "English" },
                { title: "The Night We Met", artist: "Lord Huron", lang: "English" },
                { title: "Tum Hi Ho", artist: "Arijit Singh", lang: "Hindi" },
                { title: "Channa Mereya", artist: "Arijit Singh", lang: "Hindi" },
                { title: "Skinny Love", artist: "Bon Iver", lang: "English" },
                { title: "La Vie En Rose", artist: "Édith Piaf", lang: "French" },
                { title: "All I Want", artist: "Kodaline", lang: "English" },
                { title: "Let Her Go", artist: "Passenger", lang: "English" },
                { title: "Say Something", artist: "A Great Big World", lang: "English" },
                { title: "Tera Ban Jaunga", artist: "Akhil Sachdeva", lang: "Hindi" },
                { title: "Ae Dil Hai Mushkil", artist: "Arijit Singh", lang: "Hindi" }
            ],
            movieTitles: ["Manchester by the Sea", "Blue Valentine", "Her", "Eternal Sunshine", "Taare Zameen Par", "The Pursuit of Happyness", "A Star is Born", "Marriage Story"],
            movies: [
                { Title: "Manchester by the Sea", Year: "2016", Rated: "R", Runtime: "137 min", Genre: "Drama", Director: "Kenneth Lonergan", Actors: "Casey Affleck, Michelle Williams", Plot: "A depressed uncle is asked to take care of his teenage nephew after the boy's father dies.", Poster: "https://m.media-amazon.com/images/M/MV5BMTYxMjk0NDg4Ml5BMl5BanBnXkFtZTgwODcyNjA5OTE@._V1_SX300.jpg", imdbRating: "7.8" },
                { Title: "Her", Year: "2013", Rated: "R", Runtime: "126 min", Genre: "Drama, Romance, Sci-Fi", Director: "Spike Jonze", Actors: "Joaquin Phoenix, Amy Adams, Scarlett Johansson", Plot: "In a near future, a lonely writer develops an unlikely relationship with an operating system designed to meet his every need.", Poster: "https://m.media-amazon.com/images/M/MV5BMjA1Nzk0OTM2OF5BMl5BanBnXkFtZTgwNjU2NjEwMDE@._V1_SX300.jpg", imdbRating: "8.0" },
                { Title: "Taare Zameen Par", Year: "2007", Rated: "PG", Runtime: "165 min", Genre: "Drama, Family", Director: "Aamir Khan, Amole Gupte", Actors: "Darsheel Safary, Aamir Khan", Plot: "An eight-year-old boy is thought to be a lazy trouble-maker, until the new art teacher has the patience and compassion to discover the real problem behind his struggles in school.", Poster: "https://m.media-amazon.com/images/M/MV5BMDhjZWViN2MtNzgxOS00NmI4LThiZDQtZDI3MzM4MDE4NTc0XkEyXkFqcGdeQXVyMTMxODk2OTU@._V1_SX300.jpg", imdbRating: "8.4" },
                { Title: "The Pursuit of Happyness", Year: "2006", Rated: "PG-13", Runtime: "117 min", Genre: "Biography, Drama", Director: "Gabriele Muccino", Actors: "Will Smith, Thandiwe Newton, Jaden Smith", Plot: "A struggling salesman takes custody of his son as he's poised to begin a life-changing professional career.", Poster: "https://m.media-amazon.com/images/M/MV5BMTQ5NjQ0NDI3NF5BMl5BanBnXkFtZTcwNDI0MjEzMw@@._V1_SX300.jpg", imdbRating: "8.0" }
            ]
        },
        relaxed: {
            songs: [
                { title: "Weightless", artist: "Marconi Union", lang: "English" },
                { title: "Sunset Lover", artist: "Petit Biscuit", lang: "English" },
                { title: "River Flows in You", artist: "Yiruma", lang: "English" },
                { title: "Agar Tum Saath Ho", artist: "Alka Yagnik", lang: "Hindi" },
                { title: "Tum Se Hi", artist: "Mohit Chauhan", lang: "Hindi" },
                { title: "Clair de Lune", artist: "Debussy", lang: "French" },
                { title: "Holocene", artist: "Bon Iver", lang: "English" },
                { title: "Banana Pancakes", artist: "Jack Johnson", lang: "English" },
                { title: "Better Together", artist: "Jack Johnson", lang: "English" },
                { title: "Sunday Morning", artist: "Maroon 5", lang: "English" },
                { title: "Kun Faya Kun", artist: "A.R. Rahman", lang: "Hindi" },
                { title: "Tum Ho", artist: "Mohit Chauhan", lang: "Hindi" }
            ],
            movieTitles: ["Lost in Translation", "Before Sunrise", "Paterson", "My Neighbor Totoro", "Dil Chahta Hai", "Midnight in Paris", "Chef", "The Secret Life of Walter Mitty"],
            movies: [
                { Title: "Lost in Translation", Year: "2003", Rated: "R", Runtime: "102 min", Genre: "Comedy, Drama", Director: "Sofia Coppola", Actors: "Bill Murray, Scarlett Johansson", Plot: "A fading movie star and a neglected young woman form an unlikely bond after crossing paths in Tokyo.", Poster: "https://m.media-amazon.com/images/M/MV5BMTUxMzk0NDg1MV5BMl5BanBnXkFtZTgwNDg0NjkxMDI@._V1_SX300.jpg", imdbRating: "7.7" },
                { Title: "Before Sunrise", Year: "1995", Rated: "R", Runtime: "101 min", Genre: "Drama, Romance", Director: "Richard Linklater", Actors: "Ethan Hawke, Julie Delpy", Plot: "A young man and woman meet on a train in Europe, and wind up spending one evening together in Vienna.", Poster: "https://m.media-amazon.com/images/M/MV5BZDdiZTAwYzAtMDI3Ni00OTRjLTkzN2UtMGE3MDMyZmU4NTU4XkEyXkFqcGdeQXVyNjU0OTQ0OTY@._V1_SX300.jpg", imdbRating: "8.1" },
                { Title: "My Neighbor Totoro", Year: "1988", Rated: "G", Runtime: "86 min", Genre: "Animation, Family, Fantasy", Director: "Hayao Miyazaki", Actors: "Hitoshi Takagi, Noriko Hidaka", Plot: "When two girls move to the country to be near their ailing mother, they have adventures with the wondrous forest spirits who live nearby.", Poster: "https://m.media-amazon.com/images/M/MV5BYzJjMTYyMjQtZDI0My00ZjE2LTkyNGYtOTllNGQxNDMyZjE0XkEyXkFqcGdeQXVyMTMxODk2OTU@._V1_SX300.jpg", imdbRating: "8.1" },
                { Title: "Midnight in Paris", Year: "2011", Rated: "PG-13", Runtime: "94 min", Genre: "Comedy, Fantasy, Romance", Director: "Woody Allen", Actors: "Owen Wilson, Rachel McAdams, Kathy Bates", Plot: "While on a trip to Paris with his fiancée's family, a nostalgic screenwriter finds himself mysteriously going back to the 1920s every day at midnight.", Poster: "https://m.media-amazon.com/images/M/MV5BMTM4NjY1MDQwMl5BMl5BanBnXkFtZTcwNTI3Njg3NA@@._V1_SX300.jpg", imdbRating: "7.7" }
            ]
        },
        excited: {
            songs: [
                { title: "Don't Stop Me Now", artist: "Queen", lang: "English" },
                { title: "Wake Me Up", artist: "Avicii", lang: "English" },
                { title: "Eye of the Tiger", artist: "Survivor", lang: "English" },
                { title: "Jai Ho", artist: "A. R. Rahman", lang: "Hindi" },
                { title: "Malhari", artist: "Vishal Dadlani", lang: "Hindi" },
                { title: "Gasolina", artist: "Daddy Yankee", lang: "Spanish" },
                { title: "Uptown Funk", artist: "Mark Ronson", lang: "English" },
                { title: "Thunder", artist: "Imagine Dragons", lang: "English" },
                { title: "Roar", artist: "Katy Perry", lang: "English" },
                { title: "Titanium", artist: "David Guetta ft. Sia", lang: "English" },
                { title: "Ghungroo", artist: "Arijit Singh & Shilpa Rao", lang: "Hindi" },
                { title: "Apna Time Aayega", artist: "Ranveer Singh", lang: "Hindi" }
            ],
            movieTitles: ["Mad Max: Fury Road", "Baby Driver", "Inception", "The Matrix", "Dhoom 3", "War", "John Wick", "Edge of Tomorrow", "Kingsman"],
            movies: [
                { Title: "Mad Max: Fury Road", Year: "2015", Rated: "R", Runtime: "120 min", Genre: "Action, Adventure, Sci-Fi", Director: "George Miller", Actors: "Tom Hardy, Charlize Theron", Plot: "In a post-apocalyptic wasteland, a woman rebels against a tyrannical ruler in search for her homeland with the aid of a group of female prisoners.", Poster: "https://m.media-amazon.com/images/M/MV5BN2EwM2I5OWMtMGQyMi00Zjg1LWJkNTctZTdjYTA4OGUwZjMyXkEyXkFqcGdeQXVyMTMxODk2OTU@._V1_SX300.jpg", imdbRating: "8.1" },
                { Title: "Baby Driver", Year: "2017", Rated: "R", Runtime: "113 min", Genre: "Action, Crime, Drama", Director: "Edgar Wright", Actors: "Ansel Elgort, Jon Bernthal, Jon Hamm", Plot: "After being coerced into working for a crime boss, a young getaway driver finds himself taking part in a heist doomed to fail.", Poster: "https://m.media-amazon.com/images/M/MV5BMjM3MjQ1MzkxNl5BMl5BanBnXkFtZTgwODk1ODgyMjI@._V1_SX300.jpg", imdbRating: "7.6" },
                { Title: "Inception", Year: "2010", Rated: "PG-13", Runtime: "148 min", Genre: "Action, Adventure, Sci-Fi", Director: "Christopher Nolan", Actors: "Leonardo DiCaprio, Joseph Gordon-Levitt", Plot: "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.", Poster: "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg", imdbRating: "8.8" },
                { Title: "The Matrix", Year: "1999", Rated: "R", Runtime: "136 min", Genre: "Action, Sci-Fi", Director: "Lana Wachowski, Lilly Wachowski", Actors: "Keanu Reeves, Laurence Fishburne", Plot: "A computer hacker learns from mysterious rebels about the true nature of his reality and his role in the war against its controllers.", Poster: "https://m.media-amazon.com/images/M/MV5BNzQzOTk3OTAtNDQ0Zi00ZTVkLWI0MTEtMDllZjNkYzNjNTc4L2ltYWdlXkEyXkFqcGdeQXVyNjU0OTQ0OTY@._V1_SX300.jpg", imdbRating: "8.7" },
                { Title: "John Wick", Year: "2014", Rated: "R", Runtime: "101 min", Genre: "Action, Crime, Thriller", Director: "Chad Stahelski", Actors: "Keanu Reeves, Michael Nyqvist", Plot: "An ex-hit-man comes out of retirement to track down the gangsters that killed his dog and took everything from him.", Poster: "https://m.media-amazon.com/images/M/MV5BMTU2NjA1ODgzMF5BMl5BanBnXkFtZTgwMTM2MTI4MjE@._V1_SX300.jpg", imdbRating: "7.4" }
            ]
        },
        angry: {
            songs: [
                { title: "Break Stuff", artist: "Limp Bizkit", lang: "English" },
                { title: "Killing In The Name", artist: "Rage Against The Machine", lang: "English" },
                { title: "You Oughta Know", artist: "Alanis Morissette", lang: "English" },
                { title: "Khoon Chala", artist: "Mohit Chauhan", lang: "Hindi" },
                { title: "Bhaag DK Bose", artist: "Ram Sampath", lang: "Hindi" },
                { title: "Sabotage", artist: "Beastie Boys", lang: "English" },
                { title: "In The End", artist: "Linkin Park", lang: "English" },
                { title: "Smells Like Teen Spirit", artist: "Nirvana", lang: "English" },
                { title: "Enter Sandman", artist: "Metallica", lang: "English" },
                { title: "Apna Time Aayega", artist: "Ranveer Singh", lang: "Hindi" },
                { title: "Sultan", artist: "Vishal Dadlani", lang: "Hindi" }
            ],
            movieTitles: ["Fight Club", "Oldboy", "Taxi Driver", "Whiplash", "Gangs of Wasseypur", "John Wick", "Kill Bill", "V for Vendetta"],
            movies: [
                { Title: "Fight Club", Year: "1999", Rated: "R", Runtime: "139 min", Genre: "Drama", Director: "David Fincher", Actors: "Brad Pitt, Edward Norton", Plot: "An insomniac office worker and a devil-may-care soap maker form an underground fight club that evolves into much more.", Poster: "https://m.media-amazon.com/images/M/MV5BNDIzNDU0YzEtYzE5Ni00ZjlkLTk5ZjgtNjM3NWE4YzA3Nzk3XkEyXkFqcGdeQXVyMjUzOTY1NTc@._V1_SX300.jpg", imdbRating: "8.8" },
                { Title: "Taxi Driver", Year: "1976", Rated: "R", Runtime: "114 min", Genre: "Crime, Drama", Director: "Martin Scorsese", Actors: "Robert De Niro, Jodie Foster", Plot: "A mentally unstable veteran works as a nighttime taxi driver in New York City, where the perceived decadence and sleaze fuels his urge for violent action.", Poster: "https://m.media-amazon.com/images/M/MV5BM2M1MmVhNDgtNmI0YS00ZDNmLTkyNjctNTJiYTQ2N2NmYzc2XkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg", imdbRating: "8.2" },
                { Title: "Whiplash", Year: "2014", Rated: "R", Runtime: "106 min", Genre: "Drama, Music", Director: "Damien Chazelle", Actors: "Miles Teller, J.K. Simmons", Plot: "A promising young drummer enrolls at a cut-throat music conservatory where his dreams of greatness are mentored by an instructor who will stop at nothing to realize a student's potential.", Poster: "https://m.media-amazon.com/images/M/MV5BOTA5NDZlZGUtMjAxOS00YTRkLTkwYmMtYWQ0NWEwZDZiNjEzXkEyXkFqcGdeQXVyMTMxODk2OTU@._V1_SX300.jpg", imdbRating: "8.5" },
                { Title: "Kill Bill: Vol. 1", Year: "2003", Rated: "R", Runtime: "111 min", Genre: "Action, Crime, Thriller", Director: "Quentin Tarantino", Actors: "Uma Thurman, Lucy Liu", Plot: "After awakening from a four-year coma, a former assassin wreaks vengeance on the team of assassins who betrayed her.", Poster: "https://m.media-amazon.com/images/M/MV5BNzM3NDFhYTAtYmU5Mi00NGRmLTljYjgtMDkyODQ4MjNkMGY2XkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg", imdbRating: "8.2" }
            ]
        }
    },
    textTraining: [
        { text: "I feel so happy and upbeat", label: "happy" },
        { text: "Life is great and I feel joyful", label: "happy" },
        { text: "I'm cheerful and energetic today", label: "happy" },
        { text: "Everything is wonderful and bright", label: "happy" },
        { text: "I am really sad and lonely", label: "sad" },
        { text: "I miss someone and I'm crying", label: "sad" },
        { text: "Feeling down and melancholic", label: "sad" },
        { text: "I'm heartbroken and depressed", label: "sad" },
        { text: "I am calm and relaxed", label: "relaxed" },
        { text: "I want peace and a slow afternoon", label: "relaxed" },
        { text: "Feeling peaceful and serene", label: "relaxed" },
        { text: "I'm chill and comfortable", label: "relaxed" },
        { text: "I'm hyped and energetic", label: "excited" },
        { text: "I feel thrilled and pumped", label: "excited" },
        { text: "So much energy and excitement", label: "excited" },
        { text: "I'm restless and ready for action", label: "excited" },
        { text: "I'm furious and annoyed", label: "angry" },
        { text: "Everything makes me angry", label: "angry" },
        { text: "Feeling frustrated and mad", label: "angry" },
        { text: "I'm irritated and want to scream", label: "angry" }
    ]
};

// Advanced Naive Bayes Classifier with Confidence Scores
class NaiveBayes {
    constructor() {
        this.vocab = new Set();
        this.labelCounts = {};
        this.wordCounts = {};
        this.totalDocs = 0;
        this.stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by']);
    }

    tokenize(text) {
        // Advanced tokenization with stop word removal
        return text.toLowerCase()
            .replace(/[^a-z0-9\s]/g, '')
            .split(/\s+/)
            .filter(word => word.length > 2 && !this.stopWords.has(word));
    }

    train(example) {
        const tokens = this.tokenize(example.text);
        this.totalDocs++;
        this.labelCounts[example.label] = (this.labelCounts[example.label] || 0) + 1;
        this.wordCounts[example.label] = this.wordCounts[example.label] || {};
        tokens.forEach(token => {
            this.vocab.add(token);
            this.wordCounts[example.label][token] = (this.wordCounts[example.label][token] || 0) + 1;
        });
    }

    // Predict with confidence scores for all moods
    predictWithConfidence(text) {
        const tokens = this.tokenize(text);
        const vocabSize = this.vocab.size || 1;
        const scores = {};

        for (const label in this.labelCounts) {
            const prior = Math.log(this.labelCounts[label] / this.totalDocs);
            let score = prior;
            const totalWordsForLabel = Object.values(this.wordCounts[label]).reduce((a, b) => a + b, 0) + vocabSize;

            tokens.forEach(token => {
                const count = this.wordCounts[label][token] || 0;
                const prob = (count + 1) / totalWordsForLabel;
                score += Math.log(prob);
            });

            scores[label] = score;
        }

        // Convert log scores to probabilities using softmax
        const maxScore = Math.max(...Object.values(scores));
        const expScores = {};
        let sumExp = 0;

        for (const label in scores) {
            expScores[label] = Math.exp(scores[label] - maxScore);
            sumExp += expScores[label];
        }

        const probabilities = {};
        for (const label in expScores) {
            probabilities[label] = expScores[label] / sumExp;
        }

        return probabilities;
    }

    predict(text) {
        const probs = this.predictWithConfidence(text);
        return Object.keys(probs).reduce((a, b) => probs[a] > probs[b] ? a : b);
    }

    // Get model statistics
    getModelStats() {
        return {
            vocabularySize: this.vocab.size,
            trainingExamples: this.totalDocs,
            classes: Object.keys(this.labelCounts).length,
            classDistribution: this.labelCounts
        };
    }
}

// Global state
let currentMood = null;
let currentMovies = [];
let classifier = null;
let moodConfidences = {};
let analysisHistory = [];
// App init guard to prevent modals opening before ready
let appInitialized = false;

// Initialize
async function init() {
    console.log('🎭 MoodMatch initialized!');

    // Ensure no modal is accidentally visible on startup
    try {
        document.querySelectorAll('.modal-overlay').forEach(m => m.classList.add('hidden'));
    } catch (e) { /* ignore */ }

    // Train classifier
    classifier = new NaiveBayes();
    localData.textTraining.forEach(example => classifier.train(example));
    console.log('🤖 ML Classifier trained');

    // Setup event listeners
    setupQuestions();
    setupControls();
    setupTabs();
    setupCharCounter();

    console.log('✅ All systems ready!');
    // Mark app as initialized (used to prevent premature modal opens)
    appInitialized = true;
}

// Setup question selection
function setupQuestions() {
    document.querySelectorAll('.question').forEach(question => {
        const buttons = question.querySelectorAll('.option-btn, .color-btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove selected from siblings
                buttons.forEach(b => b.classList.remove('selected'));
                // Add selected to clicked
                btn.classList.add('selected');
                // Update progress
                updateProgress();
            });
        });
    });
}

// Update progress bar
function updateProgress() {
    const totalQuestions = 4; // Color, time, tempo, story
    const answered = document.querySelectorAll('.option-btn.selected, .color-btn.selected').length;
    const progress = (answered / totalQuestions) * 100;
    document.getElementById('progressBar').style.width = `${progress}%`;
}

// Setup controls
function setupControls() {
    document.getElementById('analyze').addEventListener('click', analyzeMood);
    document.getElementById('reset').addEventListener('click', resetForm);
    document.getElementById('back').addEventListener('click', () => {
        document.getElementById('results').classList.add('hidden');
        document.getElementById('questions').classList.remove('hidden');
    });
    document.getElementById('suggestMovie').addEventListener('click', suggestRandomMovie);
}

// Setup tabs
function setupTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;

            // Update buttons
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Update content
            document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
            if (tab === 'movies') {
                document.getElementById('moviesTab').classList.add('active');
            } else {
                if (cameraStatus) cameraStatus.textContent = 'Error loading models.';
                document.getElementById('songsTab').classList.add('active');
            }
        });
    });
}

// Setup character counter
function setupCharCounter() {
    const textarea = document.getElementById('moodText');
    textarea.addEventListener('input', () => {
        const count = textarea.value.length;
        document.getElementById('charCount').textContent = count;
    });
}

// Get mood scores from questions
function getMoodScores() {
    const scores = { happy: 0, sad: 0, relaxed: 0, excited: 0, angry: 0 };
    document.querySelectorAll('.option-btn.selected, .color-btn.selected').forEach(btn => {
        const mood = btn.dataset.score;
        if (mood) scores[mood]++;
    });
    return scores;
}

// Get top mood
function getTopMood(scores) {
    return Object.keys(scores).reduce((a, b) => scores[a] >= scores[b] ? a : b);
}

// Reset form
function resetForm() {
    // Clear all selections
    document.querySelectorAll('.option-btn.selected, .color-btn.selected').forEach(btn => {
        btn.classList.remove('selected');
    });

    // Clear text input
    document.getElementById('moodText').value = '';
    document.getElementById('charCount').textContent = '0';

    // Reset progress bar
    document.getElementById('progressBar').style.width = '0%';

    console.log('🔄 Form reset');
}

// Suggest random movie
function suggestRandomMovie() {
    if (currentMovies.length === 0) {
        alert('No movies available. Please analyze your mood first!');
        return;
    }

    const randomMovie = currentMovies[Math.floor(Math.random() * currentMovies.length)];
    showMovieModal(randomMovie);
    console.log('🎲 Random movie suggested:', randomMovie.Title);
}


// Advanced mood analysis with ML confidence
async function analyzeMood() {
    console.log('🔍 Analyzing mood with AI/ML...');

    const scores = getMoodScores();
    const typedText = document.getElementById('moodText').value.trim();

    let finalMood = getTopMood(scores);
    let mlConfidences = {};

    // Use advanced ML with confidence scores if text provided
    if (typedText.length > 3) {
        mlConfidences = classifier.predictWithConfidence(typedText);
        console.log('🤖 ML Confidences:', mlConfidences);

        // Combine question scores with ML predictions (weighted)
        for (const mood in mlConfidences) {
            scores[mood] = (scores[mood] || 0) + (mlConfidences[mood] * 5);
        }

        finalMood = getTopMood(scores);
        moodConfidences = mlConfidences;
    } else {
        // Generate confidence scores from question answers
        const total = Object.values(scores).reduce((a, b) => a + b, 0) || 1;
        moodConfidences = {};
        for (const mood in scores) {
            moodConfidences[mood] = scores[mood] / total;
        }
    }

    currentMood = finalMood;

    // Add to analysis history
    analysisHistory.push({
        mood: finalMood,
        timestamp: new Date(),
        confidences: { ...moodConfidences }
    });

    console.log('✅ Final mood:', finalMood, 'Confidence:', (moodConfidences[finalMood] * 100).toFixed(1) + '%');

    // Apply mood background
    applyMoodBackground(finalMood);

    // Show results with AI insights
    displayResults(finalMood);
}

// Apply mood background with dark theme
function applyMoodBackground(mood) {
    const gradients = {
        happy: 'linear-gradient(135deg, #1a1a2e 0%, #3d2817 100%)', // Darker Gold/Brown
        sad: 'linear-gradient(135deg, #0f1729 0%, #1e2a47 100%)', // Deep Blue
        relaxed: 'linear-gradient(135deg, #0f1f1a 0%, #0f2320 100%)', // Deep Teal
        excited: 'linear-gradient(135deg, #2d1729 0%, #2d1f3d 100%)', // Deep Purple
        angry: 'linear-gradient(135deg, #2d1717 0%, #2d1a1a 100%)' // Deep Red
    };

    document.body.style.background = gradients[mood] || 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)';

    // Add radial gradients overlay for depth (more subtle)
    const overlays = {
        happy: 'radial-gradient(circle at 20% 50%, rgba(251, 191, 36, 0.05) 0%, transparent 50%)',
        sad: 'radial-gradient(circle at 20% 50%, rgba(96, 165, 250, 0.05) 0%, transparent 50%)',
        relaxed: 'radial-gradient(circle at 20% 50%, rgba(52, 211, 153, 0.05) 0%, transparent 50%)',
        excited: 'radial-gradient(circle at 20% 50%, rgba(244, 114, 182, 0.05) 0%, transparent 50%)',
        angry: 'radial-gradient(circle at 20% 50%, rgba(248, 113, 113, 0.05) 0%, transparent 50%)'
    };

    document.body.style.backgroundImage = `${overlays[mood] || ''}, ${gradients[mood] || 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)'}`;
}

// Display results with AI insights
async function displayResults(mood) {
    const moodEmojis = {
        happy: '😊',
        sad: '😢',
        relaxed: '😌',
        excited: '🤩',
        angry: '😠'
    };

    const moodDescriptions = {
        happy: 'Your vibe is bright and positive! 🌟',
        sad: 'You need some emotional comfort 💙',
        relaxed: 'Time to unwind and chill 🌊',
        excited: 'You\'re full of energy and ready to go! ⚡',
        angry: 'Channel that intensity productively 🔥'
    };

    document.getElementById('moodEmoji').textContent = moodEmojis[mood] || '🎭';
    document.getElementById('moodName').textContent = mood.toUpperCase();

    // AI dashboard removed: confidence chart and model stats omitted

    // Hide questions, show results
    document.getElementById('questions').classList.add('hidden');
    document.getElementById('results').classList.remove('hidden');

    // Show loading
    document.getElementById('loading').classList.remove('hidden');

    // Fetch movies from API
    await fetchMovies(mood);

    // Display songs
    displaySongs(mood);

    // Hide loading
    document.getElementById('loading').classList.add('hidden');

    // Show mood description
    showMoodInsight(mood, moodDescriptions[mood]);
}

// Display AI confidence chart
// AI Analysis Dashboard removed — chart and model-stat helper functions deleted

// Show mood insight
function showMoodInsight(mood, description) {
    const insightContainer = document.getElementById('moodInsight');
    if (!insightContainer) return;

    const confidence = (moodConfidences[mood] * 100).toFixed(1);
    insightContainer.innerHTML = `
    <div class="insight-content">
      <p class="insight-text">${description}</p>
      <p class="insight-confidence">AI Confidence: <strong>${confidence}%</strong></p>
    </div>
  `;
}

// Fetch movies using local dataset only (language filter removed)
async function fetchMovies(mood) {
    const movieList = document.getElementById('movieList');
    movieList.innerHTML = '<p style="text-align:center;padding:20px;color:#636e72;">Loading movies...</p>';

    const localMovies = localData.moods[mood].movies || [];
    movieList.innerHTML = '';

    // Normalize movie entries: support both string titles and full objects
    const normalizedMovies = localMovies.map(m => {
        if (typeof m === 'string') {
            return {
                Title: m,
                Poster: 'https://via.placeholder.com/200x280?text=' + encodeURIComponent(m),
                Year: '',
                imdbRating: 'N/A',
                Rated: 'N/A',
                Runtime: 'N/A',
                Genre: 'N/A',
                Plot: '',
                Director: 'N/A',
                Actors: 'N/A',
                Language: 'Various'
            };
        }
        return m;
    });

    currentMovies = normalizedMovies;

    if (normalizedMovies.length > 0) {
        normalizedMovies.forEach((movie, index) => {
            setTimeout(() => {
                const card = createMovieCard(movie);
                movieList.appendChild(card);
            }, index * 90);
        });
        // After cards have been animated in, auto-select the first movie card
        setTimeout(() => {
            const firstCard = movieList.querySelector('.movie-card');
            if (firstCard) {
                firstCard.classList.add('auto-selected');
                try { firstCard.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (err) { /* ignore in older browsers */ }
                firstCard.setAttribute('tabindex', '0');
                firstCard.focus();
            }
        }, Math.max(300, normalizedMovies.length * 90 + 80));
    } else {
        movieList.innerHTML = '<p style="text-align:center;padding:40px;color:#636e72;font-size:1.1rem;">⚠️ No local movies available for this mood.</p>';
    }

    console.log('🎬 Total movies loaded (local):', currentMovies.length);
}

// Create movie card
function createMovieCard(movie) {
    const card = document.createElement('div');
    card.className = 'movie-card';
    card.style.animation = 'fadeInUp 0.5s ease forwards';
    card.style.opacity = '1';
    card.style.visibility = 'visible';
    card.style.display = 'block';
    card.style.position = 'relative';

    const poster = movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/200x280?text=No+Poster';
    const rating = movie.imdbRating !== 'N/A' ? `⭐ ${movie.imdbRating}` : 'No Rating';

    card.innerHTML = `
    <img src="${poster}" alt="${movie.Title}" class="movie-poster" loading="lazy" />
    <div class="movie-play-overlay">
      <button class="play-trailer-btn" title="Play Trailer">
        <span class="play-icon">▶</span>
        <span class="play-text">Play Trailer</span>
      </button>
    </div>
    <div class="movie-info">
      <div class="movie-title">${movie.Title}</div>
      <div class="movie-year">${movie.Year}</div>
      <div class="movie-rating-badge">${rating}</div>
    </div>
  `;

    // Add click handler for movie details
    card.addEventListener('click', (e) => {
        if (!e.target.closest('.play-trailer-btn')) {
            showMovieModal(movie);
        }
    });

    // Add click handler for play trailer button
    const playBtn = card.querySelector('.play-trailer-btn');
    playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        playMovie(movie.Title);
    });

    console.log('🎬 Card created for:', movie.Title);
    return card;
}

// Show movie modal with details
function showMovieModal(movie) {
    const modal = document.getElementById('movieModal');
    if (!modal) {
        console.error('Movie modal not found');
        return;
    }

    // Populate modal with movie details
    document.getElementById('modalPoster').src = movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster';
    document.getElementById('modalTitle').textContent = movie.Title;
    document.getElementById('modalYear').textContent = movie.Year;
    document.getElementById('modalRating').textContent = movie.Rated !== 'N/A' ? movie.Rated : 'Not Rated';
    document.getElementById('modalRuntime').textContent = movie.Runtime !== 'N/A' ? movie.Runtime : 'N/A';
    document.getElementById('modalGenre').textContent = movie.Genre !== 'N/A' ? movie.Genre : 'N/A';
    document.getElementById('modalPlot').textContent = movie.Plot !== 'N/A' ? movie.Plot : 'No plot available';
    document.getElementById('modalDirector').textContent = movie.Director !== 'N/A' ? movie.Director : 'N/A';
    document.getElementById('modalActors').textContent = movie.Actors !== 'N/A' ? movie.Actors : 'N/A';
    document.getElementById('modalLang').textContent = movie.Language !== 'N/A' ? movie.Language : 'N/A';

    // Show modal
    modal.classList.remove('hidden');

    // Setup close handlers
    modal.querySelector('.modal-close').onclick = () => modal.classList.add('hidden');
    document.getElementById('modalOk').onclick = () => modal.classList.add('hidden');
    modal.onclick = (e) => { if (e.target === modal) modal.classList.add('hidden'); };
}

// Display songs
function displaySongs(mood) {
    const songList = document.getElementById('songList');
    songList.innerHTML = '';

    // Show all songs for the selected mood (language filtering removed)
    const rawSongs = localData.moods[mood].songs || [];
    // Normalize songs: support "Title - Artist" strings or objects
    const songs = rawSongs.map(s => {
        if (typeof s === 'string') {
            const parts = s.split(' - ');
            return {
                title: parts[0].trim(),
                artist: (parts[1] || '').trim(),
                lang: 'Various'
            };
        }
        return s;
    });

    songs.forEach((song, idx) => {
        const item = createSongItem(song, idx);
        songList.appendChild(item);
    });
}

// Create song item
function createSongItem(song, index) {
    const item = document.createElement('div');
    item.className = 'song-item clickable';
    item.style.animation = `fadeInUp 0.4s ease forwards ${index * 0.1}s`;
    // Don't set opacity to 0 - let CSS animation handle it
    item.innerHTML = `
    <div class="song-icon">🎵</div>
    <div class="song-details">
      <div class="song-title">${song.title}</div>
            <div class="song-artist">${song.artist || ''}</div>
    </div>
        ${song.lang ? `<div class="song-lang">${song.lang}</div>` : ''}
  `;
    item.setAttribute('data-title', song.title);
    item.setAttribute('data-artist', song.artist);
    item.addEventListener('click', () => {
        console.log('🎵 Song clicked:', song.title, song.artist);
        playSong(song.title, song.artist);
    });
    return item;
}

// Play song using YouTube search and embed
async function playSong(title, artist) {
    console.log('🎵 Playing song:', title, 'by', artist);
    const rawQuery = `${title} ${artist} official audio`;

    // Try YouTube Data API first (embed best-match video)
    const videoId = await getYouTubeVideoId(rawQuery);
    if (videoId) {
        const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
        showYouTubeModal(embedUrl, `${title} — ${artist}`);
        console.log('🎵 Embedded YouTube video id:', videoId);
        return;
    }

    // Fallback: open YouTube search in a new tab
    const query = encodeURIComponent(rawQuery);
    const searchUrl = `https://www.youtube.com/results?search_query=${query}`;
    window.open(searchUrl, '_blank');
    console.log('🎵 Opened YouTube search in new tab for:', title);
}

// Play movie trailer using YouTube search
async function playMovie(title) {
    console.log('🎬 Playing trailer for:', title);
    const rawQuery = `${title} official trailer`;

    // Try YouTube Data API first (embed best-match trailer)
    const videoId = await getYouTubeVideoId(rawQuery);
    if (videoId) {
        const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
        showYouTubeModal(embedUrl, `${title} — Trailer`);
        console.log('🎬 Embedded YouTube video id for trailer:', videoId);
        return;
    }

    // Fallback: open YouTube search
    const query = encodeURIComponent(rawQuery);
    const searchUrl = `https://www.youtube.com/results?search_query=${query}`;
    window.open(searchUrl, '_blank');
    console.log('🎬 Opened YouTube search in new tab for trailer:', title);
}

// Show YouTube modal
function showYouTubeModal(embedUrl, title = 'Playing...') {
    const modal = document.getElementById('youtubeModal');
    const container = document.getElementById('youtubePlayerContainer');

    // Show loading state
    container.innerHTML = `
    <div style="text-align: center; padding: 40px; color: #636e72;">
      <div class="spinner" style="margin: 0 auto 20px;"></div>
      <p>Loading ${title}...</p>
    </div>
  `;

    modal.classList.remove('hidden');

    // Load iframe after a brief delay to show loading state
    setTimeout(() => {
        container.innerHTML = `
      <div style="margin-bottom: 15px; text-align: center; color: #2d3436; font-weight: 600;">
        ${title}
      </div>
      <iframe 
        width='100%' 
        height='400' 
        src='${embedUrl}' 
        frameborder='0' 
        allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture' 
        allowfullscreen
        style="border-radius: 12px;"
      ></iframe>
    `;
    }, 300);

    modal.querySelector('.modal-close').onclick = closeYouTubeModal;
    document.getElementById('youtubeModalOk').onclick = closeYouTubeModal;
    modal.onclick = (e) => { if (e.target === modal) closeYouTubeModal(); };
}

function closeYouTubeModal() {
    const modal = document.getElementById('youtubeModal');
    document.getElementById('youtubePlayerContainer').innerHTML = '';
    modal.classList.add('hidden');
}

// OMDB integration removed; using local data only

// Webcam mood detection with face-api.js
let detectionInterval = null;
let detectedMoodData = null;

async function setupWebcamModal() {
    const modal = document.getElementById('webcamModal');
    const video = document.getElementById('webcamVideo');
    const moodResult = document.getElementById('moodResult');
    const cameraStatus = document.getElementById('cameraStatus');

    modal.classList.remove('hidden');
    moodResult.innerHTML = '<div class="loading-text">📦 Loading AI models...</div>';

    try {
        // Load face-api.js models from vladmandic (working CDN)
        console.log('🤖 Loading face-api.js models...');
        if (!window.faceapi) throw new Error('face-api.js not loaded');
        // Use CDN model path with trailing slash
        await Promise.all([
            faceapi.nets.tinyFaceDetector.loadFromUri('https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/'),
            faceapi.nets.faceExpressionNet.loadFromUri('https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/')
        ]);
        console.log('✅ Models loaded successfully');

        moodResult.innerHTML = '<div class="loading-text">📷 Requesting camera access...</div>';
        if (cameraStatus) cameraStatus.textContent = 'Requesting camera access...';

        // Request camera access
        const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: 640, height: 480 }
        });

        video.srcObject = stream;
        moodResult.innerHTML = '<div class="loading-text">🔍 Detecting your mood...</div>';
        if (cameraStatus) cameraStatus.textContent = 'Camera connected. Detecting your mood...';

        video.onloadedmetadata = () => {
            video.play();
            // Start detection
            detectMoodFromWebcam(video, moodResult).catch(err => console.error('Detection start failed:', err));
        };

    } catch (err) {
        console.error('❌ Error in setupWebcamModal:', err);
        if (err.name === 'NotAllowedError') {
            if (cameraStatus) cameraStatus.textContent = 'Camera access denied.';
            moodResult.innerHTML = `
    < div class="error-message" >
          <div style="font-size: 48px; margin-bottom: 10px;">🚫</div>
          <div style="font-weight: 600; margin-bottom: 8px;">Camera Access Denied</div>
          <div style="font-size: 0.9rem; color: #636e72;">
            Please allow camera access in your browser settings and try again.
          </div>
        </div >
    `;
        } else if (err.name === 'NotFoundError') {
            if (cameraStatus) cameraStatus.textContent = 'No camera found.';
            moodResult.innerHTML = `
    < div class="error-message" >
          <div style="font-size: 48px; margin-bottom: 10px;">📷</div>
          <div style="font-weight: 600; margin-bottom: 8px;">No Camera Found</div>
          <div style="font-size: 0.9rem; color: #636e72;">
            Please connect a camera and try again.
          </div>
        </div >
    `;
                } else {
            moodResult.innerHTML = `
    < div class="error-message" >
          <div style="font-size: 48px; margin-bottom: 10px;">⚠️</div>
          <div style="font-weight: 600; margin-bottom: 8px;">Error Loading Models</div>
          <div style="font-size: 0.9rem; color: #636e72;">
            ${err.message || 'Please check your internet connection and try again.'}
          </div>
        </div >
    `;
        }
    }

    modal.querySelector('.modal-close').onclick = closeWebcamModal;
    document.getElementById('webcamModalOk').onclick = closeWebcamModal;
    modal.onclick = (e) => { if (e.target === modal) closeWebcamModal(); };
}

// Save settings modal values when clicking Save & Close
document.getElementById('settingsModalOk')?.addEventListener('click', () => {
    // Save YouTube API key if present
    const ytInput = document.getElementById('youtubeApiKey');
    if (ytInput) {
        const yv = ytInput.value || '';
        const savedY = saveYouTubeKey(yv);
        if (savedY) {
            console.log('✅ YouTube API key saved');
        } else {
            console.log('ℹ️ YouTube API key cleared or empty');
        }
    }
    // Close settings modal
    const settingsModal = document.getElementById('settingsModal');
    if (settingsModal) settingsModal.classList.add('hidden');
});

// Map face-api emotions to our app's mood categories with ENHANCED accuracy
function mapEmotionToMood(expressions) {
    // face-api.js provides: neutral, happy, sad, angry, fearful, disgusted, surprised
    // Our app has: happy, sad, relaxed, excited, angry

    // ENHANCED emotion mapping with optimized weights and multi-factor analysis
    const emotionScores = {
        // Boost expressive emotions so neutral doesn't dominate
        happy: (expressions.happy || 0) * 2.0 + (expressions.surprised || 0) * 0.25,
        sad: (expressions.sad || 0) * 1.6 + (expressions.fearful || 0) * 0.5 + (expressions.disgusted || 0) * 0.2,
        // Relaxed only when neutral is clearly dominant
        relaxed: (expressions.neutral || 0) * 1.0 + (expressions.happy || 0) * 0.2,
        excited: (expressions.surprised || 0) * 1.6 + (expressions.happy || 0) * 0.9,
        angry: (expressions.angry || 0) * 1.8 + (expressions.disgusted || 0) * 0.7
    };

    // Advanced normalization to ensure proper probability distribution
    const total = Object.values(emotionScores).reduce((sum, val) => sum + val, 0);
    if (total > 0) {
        Object.keys(emotionScores).forEach(key => {
            emotionScores[key] = emotionScores[key] / total;
        });
    }

    // Debug: log raw expressions and mapped scores (useful while tuning)
    try {
        console.debug('Expressions:', expressions);
        console.debug('Mapped scores:', emotionScores);
    } catch (e) { /* noop */ }

    // Prefer expressive moods over 'relaxed' unless neutral is clearly dominant
    // Consider only expressive scores (exclude relaxed/neutral) to decide
    const expressive = {
        happy: emotionScores.happy || 0,
        sad: emotionScores.sad || 0,
        excited: emotionScores.excited || 0,
        angry: emotionScores.angry || 0
    };

    const expressiveSorted = Object.entries(expressive).sort((a, b) => b[1] - a[1]);
    const bestExpressive = expressiveSorted[0];
    const expressiveTop = bestExpressive ? bestExpressive[1] : 0;
    const expressiveName = bestExpressive ? bestExpressive[0] : null;

    // If an expressive mood has reasonable confidence, choose it
    // Threshold tuned to avoid neutral always winning — adjust if needed
    const EXPRESSIVE_THRESHOLD = 0.35;

    let chosenMood = 'relaxed';
    if (expressiveTop >= EXPRESSIVE_THRESHOLD) {
        chosenMood = expressiveName;
    } else {
        // Fall back to highest overall score, but prefer expressive if close
        const sorted = Object.entries(emotionScores).sort((a, b) => b[1] - a[1]);
        chosenMood = sorted[0][0];
        const topScore = sorted[0][1] || 0;
        const secondScore = sorted[1] ? sorted[1][1] : 0;
        // If relaxed is top but expressive second is close, pick expressive
        if (chosenMood === 'relaxed' && (topScore - secondScore) < 0.12 && sorted[1] && ['happy','sad','excited','angry'].includes(sorted[1][0])) {
            chosenMood = sorted[1][0];
        }
    }

    // Confidence = mapped score for chosen mood
    const confidence = Math.max(emotionScores[chosenMood] || 0, 0.05);
    return { mood: chosenMood, confidence: confidence, allScores: emotionScores };
}

async function detectMoodFromWebcam(video, moodResult) {
    const canvas = document.createElement('canvas');

    // Wait for video to be ready
    await new Promise(resolve => {
        if (video.readyState >= 2) {
            resolve();
        } else {
            video.onloadeddata = resolve;
        }
    });

    // Match canvas size to video element actual video size (better for detection accuracy)
    const displaySize = { width: video.videoWidth || video.offsetWidth, height: video.videoHeight || video.offsetHeight };
    canvas.width = displaySize.width;
    canvas.height = displaySize.height;
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.pointerEvents = 'none';

    video.parentNode.style.position = 'relative';
    video.parentNode.insertBefore(canvas, video.nextSibling);

    let consecutiveDetections = 0;
    let lastDetectedMood = null;
    const REQUIRED_DETECTIONS = 2; // Faster response: stabilize after 2 consistent detections
    let autoApplied = false;

    // Mood history for smoothing
    let moodHistory = [];
    const HISTORY_SIZE = 5;

    async function analyze() {
        try {
            // OPTIMIZED detection options for maximum accuracy
            // Use single face detection for stability in webcam scenarios
            const detection = await faceapi
                .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({
                    inputSize: 416,  // balanced size
                    scoreThreshold: 0.25 // slightly lower to detect faces in softer lighting
                }))
                .withFaceExpressions();

            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            if (detection) {
                // Draw face detection box with vibrant styling
                const resized = faceapi.resizeResults(detection, displaySize);
                const box = resized.detection.box;
                ctx.strokeStyle = '#667eea';
                ctx.lineWidth = 3;
                ctx.strokeRect(box.x, box.y, box.width, box.height);
                ctx.shadowColor = '#667eea';
                ctx.shadowBlur = 10;
                ctx.strokeRect(box.x, box.y, box.width, box.height);
                ctx.shadowBlur = 0;

                const expressions = detection.expressions;
                const moodData = mapEmotionToMood(expressions);
                detectedMoodData = moodData;
                // Debug: log detected expressions and chosen mood
                try { console.debug('Detected expressions:', expressions, '=>', moodData); } catch (e) {}

                // Add to mood history for smoothing
                moodHistory.push(moodData.mood);
                if (moodHistory.length > HISTORY_SIZE) {
                    moodHistory.shift();
                }

                // Get most common mood from history
                const moodCounts = {};
                moodHistory.forEach(m => {
                    moodCounts[m] = (moodCounts[m] || 0) + 1;
                });
                const smoothedMood = Object.keys(moodCounts).reduce((a, b) =>
                    moodCounts[a] > moodCounts[b] ? a : b
                );

                // Only increment if smoothed mood matches
                if (lastDetectedMood === smoothedMood) {
                    consecutiveDetections++;
                } else {
                    lastDetectedMood = smoothedMood;
                    consecutiveDetections = 1;
                }

                const moodEmojis = {
                    happy: '😊',
                    sad: '😢',
                    relaxed: '😌',
                    excited: '🤩',
                    angry: '😠'
                };

                const moodColors = {
                    happy: '#fbbf24',
                    sad: '#60a5fa',
                    relaxed: '#34d399',
                    excited: '#f472b6',
                    angry: '#f87171'
                };

                const progressPercent = Math.min((consecutiveDetections / REQUIRED_DETECTIONS) * 100, 100);
                const isStable = consecutiveDetections >= REQUIRED_DETECTIONS;

                moodResult.innerHTML = `
          <div class="mood-detection-result">
            <div style="font-size: 64px; margin-bottom: 15px; filter: drop-shadow(0 0 10px ${moodColors[smoothedMood]});">
              ${moodEmojis[smoothedMood]}
            </div>
            <div style="font-size: 1.5rem; font-weight: 700; margin-bottom: 8px; color: ${moodColors[smoothedMood]}; text-transform: uppercase;">
              ${smoothedMood}
            </div>
            <div style="font-size: 1rem; color: var(--text-secondary); margin-bottom: 15px;">
              Confidence: <strong style="color: var(--accent-cyan);">${(moodData.confidence * 100).toFixed(1)}%</strong>
            </div>
            ${!isStable ? `
              <div style="margin-top: 15px;">
                <div style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 8px; font-weight: 500;">
                  🎯 Stabilizing detection... ${consecutiveDetections}/${REQUIRED_DETECTIONS}
                </div>
                <div style="width: 100%; height: 8px; background: rgba(255,255,255,0.1); border-radius: 4px; overflow: hidden;">
                  <div style="width: ${progressPercent}%; height: 100%; background: linear-gradient(90deg, #667eea, #764ba2); transition: width 0.3s; box-shadow: 0 0 10px rgba(102, 126, 234, 0.5);"></div>
                </div>
              </div>
            ` : `
              <div style="margin: 20px 0; padding: 15px; background: rgba(102, 126, 234, 0.1); border-radius: 12px; border: 1px solid rgba(102, 126, 234, 0.3);">
                <div style="font-size: 1rem; color: var(--text-primary); margin-bottom: 10px; font-weight: 600;">
                  ✨ Detection Complete!
                </div>
                <div style="font-size: 0.85rem; color: var(--text-secondary);">
                  Your mood has been accurately detected
                </div>
              </div>
              <button id="applyDetectedMood" class="btn-primary" style="margin-top: 15px;">
                <span class="btn-icon">🎬</span>
                <span class="btn-text">Get My Recommendations</span>
              </button>
            `}
          </div>
        `;

                // Add click handler for apply button
                if (isStable) {
                    const applyBtn = document.getElementById('applyDetectedMood');
                    if (applyBtn) {
                        applyBtn.onclick = () => {
                            console.log('🎯 Applying mood:', smoothedMood);
                            // Stop detection loop
                            if (detectionInterval) {
                                cancelAnimationFrame(detectionInterval);
                                detectionInterval = null;
                            }
                            // Update moodData to use smoothed mood
                            detectedMoodData.mood = smoothedMood;
                            applyDetectedMood(smoothedMood);
                            closeWebcamModal();
                        };
                    }

                    // Auto-apply once detection is stable
                    if (!autoApplied) {
                        autoApplied = true;
                        setTimeout(() => {
                            if (consecutiveDetections >= REQUIRED_DETECTIONS) {
                                console.log('🎯 Auto-applying detected mood:', smoothedMood);
                                if (detectionInterval) {
                                    cancelAnimationFrame(detectionInterval);
                                    detectionInterval = null;
                                }
                                detectedMoodData.mood = smoothedMood;
                                applyDetectedMood(smoothedMood);
                                closeWebcamModal();
                            }
                        }, 700);
                    }
                }
            } else {
                consecutiveDetections = 0;
                lastDetectedMood = null;
                moodHistory = [];

                moodResult.innerHTML = `
          <div class="mood-detection-result">
            <div style="font-size: 48px; margin-bottom: 15px;">👤</div>
            <div style="font-size: 1.2rem; font-weight: 600; color: var(--text-primary); margin-bottom: 12px;">
              Position your face in the camera
            </div>
            <div style="font-size: 0.95rem; color: var(--text-secondary); line-height: 1.6;">
              💡 <strong>Tips:</strong><br>
              • Look directly at the camera<br>
              • Ensure good lighting<br>
              • Keep your face centered<br>
              • Stay still for best results
            </div>
          </div>
        `;
            }

                // continue to next frame inside finally-like flow
            } catch (error) {
                console.error('Detection error:', error);
            }

            if (!video.paused && !video.ended) {
                detectionInterval = requestAnimationFrame(analyze);
            }
    }

    // Start the analyze loop
    analyze();
}

// Apply detected mood and show recommendations
function applyDetectedMood(mood) {
    console.log('Applying detected mood:', mood);
    currentMood = mood;

    // Simulate the mood being selected
    moodConfidences = detectedMoodData.allScores;

    // Add to analysis history as camera source
    if (Array.isArray(analysisHistory)) {
        analysisHistory.push({
            mood,
            timestamp: new Date(),
            source: 'camera',
            confidences: { ...detectedMoodData.allScores }
        });
    }

    // Show results
    displayResults(mood);
}

// Close webcam modal
function closeWebcamModal() {
    const modal = document.getElementById('webcamModal');
    const video = document.getElementById('webcamVideo');

    // Stop animation frame
    if (detectionInterval) {
        cancelAnimationFrame(detectionInterval);
        detectionInterval = null;
    }

    // Stop video stream
    if (video.srcObject) {
        video.srcObject.getTracks().forEach(track => track.stop());
        video.srcObject = null;
    }

    // Remove canvas if exists
    const canvas = modal.querySelector('canvas');
    if (canvas) {
        canvas.remove();
    }

    modal.classList.add('hidden');
}

// Add event listener for mood detection button
window.addEventListener('DOMContentLoaded', () => {
    const detectMoodBtn = document.getElementById('detectMood');
    if (detectMoodBtn) {
        detectMoodBtn.onclick = setupWebcamModal;
    }
    // Populate YouTube API key input if saved
    const ytInput = document.getElementById('youtubeApiKey');
    if (ytInput) {
        try {
            ytInput.value = localStorage.getItem('YOUTUBE_API_KEY') || '';
        } catch (e) { /* ignore */ }
    }
    // Wire header nav buttons (use functions from app_enhanced.js if available)
    const historyBtn = document.getElementById('historyBtn');
    const favoritesBtn = document.getElementById('favoritesBtn');
    const statsBtn = document.getElementById('statsBtn');
    const settingsBtn = document.getElementById('settingsBtn');

    if (historyBtn) {
        historyBtn.addEventListener('click', () => {
            if (typeof showHistory === 'function') return showHistory();
            const modal = document.getElementById('historyModal'); if (modal) modal.classList.remove('hidden');
        });
    }

    if (favoritesBtn) {
        favoritesBtn.addEventListener('click', () => {
            if (typeof showFavorites === 'function') return showFavorites();
            const modal = document.getElementById('favoritesModal'); if (modal) modal.classList.remove('hidden');
        });
    }

    if (statsBtn) {
        statsBtn.addEventListener('click', () => {
            if (typeof showStats === 'function') return showStats();
            const modal = document.getElementById('statsModal'); if (modal) modal.classList.remove('hidden');
        });
    }

    if (settingsBtn) {
        settingsBtn.addEventListener('click', () => {
            const modal = document.getElementById('settingsModal'); if (modal) modal.classList.remove('hidden');
        });
    }

    // Global handler: close any open modal on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal-overlay').forEach(m => {
                if (!m.classList.contains('hidden')) m.classList.add('hidden');
            });
        }
    });
});

// Initialize when DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
