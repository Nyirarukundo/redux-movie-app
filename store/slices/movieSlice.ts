import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { db } from '../../config/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { RootState } from '..';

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
  actionMovies: Movie[];
  comedyMovies: Movie[];
  animationMovies: Movie[];
  favorites: Movie[];
  watchedMovies: Movie[];
  searchHistory: string[];
  searchResults: Movie[];
  selectedMovie: any | null;
  selectedMovieCredits: any[] | null;
  relatedMovies: Movie[];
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
  actionMovies: [],
  comedyMovies: [],
  animationMovies: [],
  favorites: [],
  watchedMovies: [],
  searchHistory: [],
  searchResults: [],
  selectedMovie: null,
  selectedMovieCredits: null,
  relatedMovies: [],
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

export const fetchMoviesByGenre = createAsyncThunk('movies/fetchByGenre', async (genreId: number) => {
  const response = await fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=${genreId}&sort_by=popularity.desc`);
  const data = await response.json();
  return { genreId, movies: data.results };
});

export const searchMovies = createAsyncThunk('movies/search', async (query: string) => {
  const response = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}`);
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

export const fetchRelatedMovies = createAsyncThunk('movies/fetchRelated', async (movieId: number) => {
  const response = await fetch(`${BASE_URL}/movie/${movieId}/recommendations?api_key=${API_KEY}`);
  const data = await response.json();
  return data.results.slice(0, 10);
});

const sanitizeMovies = (movies: Movie[]) => {
  return movies.map(movie => {
    const cleanMovie: any = { ...movie };
    Object.keys(cleanMovie).forEach(key => {
      if (cleanMovie[key] === undefined) {
        delete cleanMovie[key];
      }
    });
    return cleanMovie;
  });
};

export const toggleFavoriteAsync = createAsyncThunk('movies/toggleFavoriteAsync', async (movie: Movie, { dispatch, getState }) => {
  // First, update local state for immediate UI feedback
  dispatch(movieSlice.actions.toggleFavorite(movie));
  
  const state = getState() as RootState;
  const { user } = state.auth;
  
  if (user?.uid) {
    try {
      const userDocRef = doc(db, 'users', user.uid);
      await setDoc(userDocRef, {
        favorites: sanitizeMovies(state.movies.favorites),
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      console.error("Error saving favorites to Firestore:", error);
    }
  }
});

export const addToWatchedAsync = createAsyncThunk('movies/addToWatchedAsync', async (movie: Movie, { dispatch, getState }) => {
  dispatch(movieSlice.actions.addToWatched(movie));
  const state = getState() as RootState;
  const { user } = state.auth;
  if (user?.uid) {
    await setDoc(doc(db, 'users', user.uid), {
      watchedMovies: sanitizeMovies(state.movies.watchedMovies),
    }, { merge: true });
  }
});

export const addSearchTermAsync = createAsyncThunk('movies/addSearchTermAsync', async (term: string, { dispatch, getState }) => {
  dispatch(movieSlice.actions.addSearchTerm(term));
  const state = getState() as RootState;
  const { user } = state.auth;
  if (user?.uid) {
    await setDoc(doc(db, 'users', user.uid), {
      searchHistory: state.movies.searchHistory,
    }, { merge: true });
  }
});
export const syncUserData = createAsyncThunk('movies/syncUserData', async (_, { getState }) => {
  const state = getState() as RootState;
  const { user } = state.auth;
  const { favorites, watchedMovies, searchHistory } = state.movies;

  if (user?.uid) {
    await setDoc(doc(db, 'users', user.uid), {
      favorites: sanitizeMovies(favorites),
      watchedMovies: sanitizeMovies(watchedMovies),
      searchHistory,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  }
});

export const loadUserData = createAsyncThunk('movies/loadUserData', async (uid: string) => {
  const docRef = doc(db, 'users', uid);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data();
  }
  return null;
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
    addToWatched: (state, action: PayloadAction<Movie>) => {
      const exists = state.watchedMovies.find((m) => m.id === action.payload.id);
      if (!exists) {
        state.watchedMovies.unshift(action.payload);
      }
    },
    addSearchTerm: (state, action: PayloadAction<string>) => {
      if (!state.searchHistory.includes(action.payload)) {
        state.searchHistory.unshift(action.payload);
        if (state.searchHistory.length > 10) {
          state.searchHistory.pop();
        }
      }
    },
    clearSearchHistory: (state) => {
      state.searchHistory = [];
    },
    clearSelectedMovie: (state) => {
      state.selectedMovie = null;
      state.selectedMovieCredits = null;
      state.relatedMovies = [];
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
      .addCase(fetchMoviesByGenre.fulfilled, (state, action) => {
        const { genreId, movies } = action.payload;
        if (genreId === 28) state.actionMovies = movies;
        else if (genreId === 35) state.comedyMovies = movies;
        else if (genreId === 16) state.animationMovies = movies;
      })
      .addCase(searchMovies.fulfilled, (state, action) => {
        state.searchResults = action.payload;
      })
      .addCase(fetchMovieDetails.fulfilled, (state, action) => {
        state.selectedMovie = action.payload;
      })
      .addCase(fetchMovieCredits.fulfilled, (state, action) => {
        state.selectedMovieCredits = action.payload;
      })
      .addCase(fetchRelatedMovies.fulfilled, (state, action) => {
        state.relatedMovies = action.payload;
      })
      .addCase(loadUserData.fulfilled, (state, action) => {
        if (action.payload) {
          state.favorites = action.payload.favorites || [];
          state.watchedMovies = action.payload.watchedMovies || [];
          state.searchHistory = action.payload.searchHistory || [];
        }
      })
      .addMatcher(
        (action) => action.type === 'auth/logout',
        (state) => {
          state.favorites = [];
          state.watchedMovies = [];
          state.searchHistory = [];
          state.searchResults = [];
        }
      );
  },
});

export const { toggleFavorite, addToWatched, addSearchTerm, clearSearchHistory, clearSelectedMovie } = movieSlice.actions;
export default movieSlice.reducer;
