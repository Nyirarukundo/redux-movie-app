import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

const API_KEY = '812ccea78f7720922490dc149a32d1ea';
const BASE_URL = 'https://api.themoviedb.org/3';
export const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

export interface Movie {
  id: number;
  title?: string;
  name?: string;
  poster_path: string;
  backdrop_path: string;
  overview: string;
  vote_average: number;
}

export interface Channel {
  id: string;
  name: string;
  logo: string;
}

interface MovieState {
  featured: Movie[];
  channels: Channel[];
  koreanShows: Movie[];
  favorites: Movie[];
  selectedMovie: any | null;
  selectedMovieCredits: any[] | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: MovieState = {
  featured: [],
  channels: [
    { id: '1', name: 'Disney+', logo: 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Disney%2B_logo.svg' },
    { id: '2', name: 'Netflix', logo: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg' },
    { id: '3', name: 'Prime Video', logo: 'https://upload.wikimedia.org/wikipedia/commons/1/11/Amazon_Prime_Video_logo.svg' },
    { id: '4', name: 'Apple TV', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/28/Apple_TV_Plus_Logo.svg' },
  ],
  koreanShows: [],
  favorites: [],
  selectedMovie: null,
  selectedMovieCredits: null,
  status: 'idle',
  error: null,
};

export const fetchFeaturedMovies = createAsyncThunk('movies/fetchFeatured', async () => {
  const response = await fetch(`${BASE_URL}/trending/all/day?api_key=${API_KEY}`);
  const data = await response.json();
  return data.results.slice(0, 5);
});

export const fetchKoreanShows = createAsyncThunk('movies/fetchKorean', async () => {
  const response = await fetch(`${BASE_URL}/discover/tv?api_key=${API_KEY}&with_original_language=ko&sort_by=popularity.desc`);
  const data = await response.json();
  return data.results;
});

export const fetchMovieDetails = createAsyncThunk('movies/fetchDetails', async (movieId: number) => {
  const response = await fetch(`${BASE_URL}/movie/${movieId}?api_key=${API_KEY}`);
  return await response.json();
});

export const fetchMovieCredits = createAsyncThunk('movies/fetchCredits', async (movieId: number) => {
  const response = await fetch(`${BASE_URL}/movie/${movieId}/credits?api_key=${API_KEY}`);
  const data = await response.json();
  return data.cast.slice(0, 10);
});

const movieSlice = createSlice({
  name: 'movies',
  initialState,
  reducers: {
    toggleFavorite: (state, action: PayloadAction<Movie>) => {
      const exists = state.favorites.find((m) => m.id === action.payload.id);
      if (exists) {
        state.favorites = state.favorites.filter((m) => m.id !== action.payload.id);
      } else {
        state.favorites.push(action.payload);
      }
    },
    clearSelectedMovie: (state) => {
      state.selectedMovie = null;
      state.selectedMovieCredits = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeaturedMovies.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchFeaturedMovies.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.featured = action.payload;
      })
      .addCase(fetchKoreanShows.fulfilled, (state, action) => {
        state.koreanShows = action.payload;
      })
      .addCase(fetchMovieDetails.fulfilled, (state, action) => {
        state.selectedMovie = action.payload;
      })
      .addCase(fetchMovieCredits.fulfilled, (state, action) => {
        state.selectedMovieCredits = action.payload;
      });
  },
});

export const { toggleFavorite, clearSelectedMovie } = movieSlice.actions;
export default movieSlice.reducer;
