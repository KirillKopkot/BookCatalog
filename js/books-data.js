// Временные данные каталога.
// Позже массив BOOKS будет заменён на запрос fetch к серверу Django,
// который вернёт книги в JSON с теми же полями.
// rating — оценка от 1 до 5; cover — путь к картинке или пустая строка.
const BOOKS = [
    {
        id: 1,
        title: 'Pride and Prejudice',
        author: 'Jane Austen',
        genre: 'Classic',
        year: 1813,
        description: 'Elizabeth Bennet meets the proud and wealthy Mr. Darcy and dislikes him at once. Both have to overcome their first impressions before they can understand each other.',
        cover: '',
        rating: 4.7
    },
    {
        id: 2,
        title: 'Crime and Punishment',
        author: 'Fyodor Dostoevsky',
        genre: 'Classic',
        year: 1866,
        description: 'A poor former student in Saint Petersburg commits a murder he believes he can justify. Guilt and a patient investigator slowly close in on him.',
        cover: '',
        rating: 4.6
    },
    {
        id: 3,
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        genre: 'Fiction',
        year: 1925,
        description: 'Nick Carraway watches his mysterious neighbour Jay Gatsby throw lavish parties on Long Island. Behind them lies an obsession with a woman from the past.',
        cover: '',
        rating: 4.2
    },
    {
        id: 4,
        title: 'To Kill a Mockingbird',
        author: 'Harper Lee',
        genre: 'Fiction',
        year: 1960,
        description: 'Young Scout Finch grows up in a small Alabama town. Her father, a lawyer, defends a Black man who has been unjustly accused of a crime.',
        cover: '',
        rating: 4.8
    },
    {
        id: 5,
        title: 'One Hundred Years of Solitude',
        author: 'Gabriel García Márquez',
        genre: 'Fiction',
        year: 1967,
        description: 'The novel follows seven generations of the Buendía family in the town of Macondo. Everyday life and magic exist side by side.',
        cover: '',
        rating: 4.4
    },
    {
        id: 6,
        title: 'The Hobbit',
        author: 'J. R. R. Tolkien',
        genre: 'Fantasy',
        year: 1937,
        description: 'Bilbo Baggins leaves his comfortable home to help a company of dwarves reclaim their treasure from a dragon. On the way he finds a magic ring.',
        cover: '',
        rating: 4.9
    },
    {
        id: 7,
        title: 'A Wizard of Earthsea',
        author: 'Ursula K. Le Guin',
        genre: 'Fantasy',
        year: 1968,
        description: 'A gifted and proud boy named Ged studies at a school for wizards. A reckless spell releases a shadow that he must face.',
        cover: '',
        rating: 4.3
    },
    {
        id: 8,
        title: 'A Brief History of Time',
        author: 'Stephen Hawking',
        genre: 'Science',
        year: 1988,
        description: 'Hawking explains the Big Bang, black holes and the nature of time for general readers. The book became a worldwide bestseller.',
        cover: '',
        rating: 4.5
    },
    {
        id: 9,
        title: 'The Selfish Gene',
        author: 'Richard Dawkins',
        genre: 'Science',
        year: 1976,
        description: 'Dawkins looks at evolution from the point of view of the gene. The book also introduced the word "meme".',
        cover: '',
        rating: 4.1
    },
    {
        id: 10,
        title: 'Cosmos',
        author: 'Carl Sagan',
        genre: 'Science',
        year: 1980,
        description: 'Sagan tells the story of the universe and of the people who learned to study it. It accompanied the television series of the same name.',
        cover: '',
        rating: 4.7
    },
    {
        id: 11,
        title: "Charlotte's Web",
        author: 'E. B. White',
        genre: 'Kids',
        year: 1952,
        description: 'A pig named Wilbur is in danger of being slaughtered. His friend Charlotte, a spider, saves him by writing words in her web.',
        cover: '',
        rating: 4.6
    },
    {
        id: 12,
        title: 'The Little Prince',
        author: 'Antoine de Saint-Exupéry',
        genre: 'Kids',
        year: 1943,
        description: 'A pilot stranded in the desert meets a boy who has come from a tiny asteroid. The prince tells him about his rose and the planets he has visited.',
        cover: '',
        rating: 4.8
    }
];
