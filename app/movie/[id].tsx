import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { fetchMovieDetails, fetchMovieCredits, fetchRelatedMovies, toggleFavoriteAsync, addToWatchedAsync, IMAGE_BASE_URL, clearSelectedMovie } from '../../store/slices/movieSlice';
import { LinearGradient } from 'expo-linear-gradient';
import { Play, Heart, ChevronLeft, Star, Clock } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function MovieDetailsScreen() {
  const { id } = useLocalSearchParams();
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { selectedMovie, selectedMovieCredits, relatedMovies, favorites } = useSelector((state: RootState) => state.movies);

  useEffect(() => {
    if (id) {
      dispatch(fetchMovieDetails(Number(id)));
      dispatch(fetchMovieCredits(Number(id)));
      dispatch(fetchRelatedMovies(Number(id)));
    }
    return () => {
      dispatch(clearSelectedMovie());
    };
  }, [id, dispatch]);

  if (!selectedMovie) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3A86FF" />
      </View>
    );
  }

  const isFavorite = favorites.some((m) => m.id === selectedMovie.id);

  const handleWatchNow = () => {
    dispatch(addToWatchedAsync(selectedMovie) as any);
    alert('Starting movie playback...');
  };

  return (
    <View style={styles.container}>
      <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
        {/* Backdrop & Header */}
        <View style={styles.headerContainer}>
          <Image
            source={{ uri: `${IMAGE_BASE_URL}${selectedMovie.backdrop_path}` }}
            style={styles.backdrop}
          />
          <LinearGradient
            colors={['rgba(0,0,0,0.5)', 'transparent', 'rgba(0,0,0,0.9)']}
            style={styles.gradient}
          />
          
          <SafeAreaView style={styles.headerActions}>
            <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
              <ChevronLeft size={28} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => dispatch(toggleFavoriteAsync(selectedMovie) as any)} style={styles.iconButton}>
              <Heart size={28} color={isFavorite ? '#FF4D6D' : '#fff'} fill={isFavorite ? '#FF4D6D' : 'transparent'} />
            </TouchableOpacity>
          </SafeAreaView>

          <View style={styles.titleSection}>
            <Text style={styles.title}>{selectedMovie.title || selectedMovie.name}</Text>
            <View style={styles.metaContainer}>
              <View style={styles.metaItem}>
                <Star size={16} color="#FFD700" fill="#FFD700" />
                <Text style={styles.metaText}>{selectedMovie.vote_average.toFixed(1)}</Text>
              </View>
              <View style={styles.metaItem}>
                <Clock size={16} color="#ccc" />
                <Text style={styles.metaText}>{selectedMovie.runtime || 120} min</Text>
              </View>
              <Text style={styles.metaText}>{selectedMovie.release_date?.split('-')[0] || '2024'}</Text>
            </View>
          </View>
        </View>

        {/* Action Button */}
        <View style={styles.actions}>
          <TouchableOpacity style={styles.playButton} onPress={handleWatchNow}>
            <LinearGradient
              colors={['#3A86FF', '#8338EC']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.playGradient}
            >
              <Play size={24} color="#fff" fill="#fff" />
              <Text style={styles.playText}>Watch Now</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Story Section */}
        <View style={styles.contentSection}>
          <Text style={styles.sectionTitle}>Story Line</Text>
          <Text style={styles.overview}>{selectedMovie.overview}</Text>
        </View>

        {/* Cast Section */}
        <View style={styles.contentSection}>
          <Text style={styles.sectionTitle}>Top Cast</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.castList}>
            {selectedMovieCredits?.map((actor) => (
              <View key={actor.id} style={styles.castCard}>
                <Image
                  source={{ uri: actor.profile_path ? `${IMAGE_BASE_URL}${actor.profile_path}` : 'https://www.pngitem.com/pimgs/m/146-1468479_my-profile-icon-blank-profile-picture-circle-hd.png' }}
                  style={styles.castImage}
                />
                <Text style={styles.castName} numberOfLines={1}>{actor.name}</Text>
                <Text style={styles.castRole} numberOfLines={1}>{actor.character}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
        {/* Related Movies Section */}
        {relatedMovies.length > 0 && (
          <View style={styles.contentSection}>
            <Text style={styles.sectionTitle}>Related Movies</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.castList}>
                  {relatedMovies?.map((movie) => (
                    <TouchableOpacity 
                      key={movie.id} 
                      style={styles.relatedCard}
                      onPress={() => router.push(`/movie/${movie.id}`)}
                    >
                      <Image
                        source={{ uri: `${IMAGE_BASE_URL}${movie.poster_path}` }}
                        style={styles.relatedImage}
                      />
                      <Text style={styles.castName} numberOfLines={1}>{movie.title || movie.name}</Text>
                    </TouchableOpacity>
                  ))}
            </ScrollView>
          </View>
        )}

        <View style={{ height: 50 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  headerContainer: {
    height: 500,
    width: width,
  },
  backdrop: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  gradient: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  headerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 10,
  },
  iconButton: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleSection: {
    position: 'absolute',
    bottom: 30,
    paddingHorizontal: 20,
    width: '100%',
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
    gap: 20,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    color: '#ccc',
    fontSize: 16,
    fontWeight: '500',
  },
  actions: {
    paddingHorizontal: 20,
    marginTop: -30,
  },
  playButton: {
    height: 60,
    borderRadius: 30,
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#3A86FF',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  playGradient: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  playText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  contentSection: {
    paddingHorizontal: 20,
    marginTop: 35,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  overview: {
    fontSize: 16,
    color: '#ccc',
    lineHeight: 24,
  },
  castList: {
    paddingBottom: 10,
  },
  castCard: {
    width: 80,
    marginRight: 20,
    alignItems: 'center',
  },
  castImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  castName: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  castRole: {
    color: '#999',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 2,
  },
  relatedCard: {
    width: 100,
    marginRight: 20,
  },
  relatedImage: {
    width: 100,
    height: 150,
    borderRadius: 15,
    marginBottom: 8,
  },
});
