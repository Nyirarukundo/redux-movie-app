import React from 'react';
import { ScrollView, TouchableOpacity, Image, StyleSheet, Text } from 'react-native';
import { IMAGE_BASE_URL, Movie } from '../store/slices/movieSlice';
import { useRouter } from 'expo-router';

interface MovieRowProps {
  movies: Movie[];
}

const MovieRow: React.FC<MovieRowProps> = ({ movies }) => {
  const router = useRouter();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {movies?.map((movie) => (
        <TouchableOpacity 
          key={movie.id} 
          style={styles.movieCard} 
          activeOpacity={0.8}
          onPress={() => router.push(`/movie/${movie.id}`)}
        >
          <Image
            source={{ uri: `${IMAGE_BASE_URL}${movie.poster_path}` }}
            style={styles.poster}
          />
          <Text style={styles.title} numberOfLines={1}>{movie.title || movie.name}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  movieCard: {
    width: 150,
    marginHorizontal: 8,
  },
  poster: {
    width: 150,
    height: 200,
    borderRadius: 20,
    backgroundColor: '#333',
  },
  title: {
    color: '#1A1A1A',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    paddingHorizontal: 4,
  },
});

export default MovieRow;
