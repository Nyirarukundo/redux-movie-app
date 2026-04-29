import React, { useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Heart } from 'lucide-react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../../store';
import { fetchFeaturedMovies, fetchKoreanShows, fetchMoviesByGenre } from '../../store/slices/movieSlice';
import FeaturedCarousel from '../../components/FeaturedCarousel';
import ChannelList from '../../components/ChannelList';
import MovieRow from '../../components/MovieRow';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { 
    featured = [], 
    koreanShows = [], 
    actionMovies = [], 
    comedyMovies = [], 
    animationMovies = [], 
    channels = [], 
    status 
  } = useSelector((state: RootState) => state.movies);
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  const getInitial = () => {
    if (user?.displayName) return user.displayName[0].toUpperCase();
    if (user?.email) return user.email[0].toUpperCase();
    return 'U';
  };
  const [carouselIndex, setCarouselIndex] = React.useState(0);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
    } else {
      const loadData = () => {
        dispatch(fetchFeaturedMovies());
        dispatch(fetchKoreanShows());
        dispatch(fetchMoviesByGenre(28)); // Action
        dispatch(fetchMoviesByGenre(35)); // Comedy
        dispatch(fetchMoviesByGenre(16)); // Animation
      };

      loadData();

      // Auto-refresh data every 3 minutes (180,000 ms)
      const interval = setInterval(() => {
        loadData();
        console.log('Refreshing movies...');
      }, 180000);

      // Auto-cycle carousel every 10 seconds (for better UX, but 3 mins was requested for "popular ones make change by itself")
      // I will implement a cycling effect that changes the "popular" featured movie index.
      const cycleInterval = setInterval(() => {
        setCarouselIndex((prev) => (prev + 1) % 5);
      }, 10000); // 10s cycle for visual effect, but data refreshes at 3m

      return () => {
        clearInterval(interval);
        clearInterval(cycleInterval);
      };
    }
  }, [isAuthenticated, dispatch, router]);

  if (status === 'loading' && featured.length === 0) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#3A86FF" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.push('/(tabs)/profile')}>
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>{getInitial()}</Text>
            </View>
          </TouchableOpacity>
          <Image
            source={{ uri: 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Disney%2B_logo.svg' }}
            style={styles.logo}
            resizeMode="contain"
          />
          <TouchableOpacity style={styles.heartButton} onPress={() => router.push('/(tabs)/favorites')}>
            <Heart size={24} color="#FF4D6D" fill="#FF4D6D" />
          </TouchableOpacity>
        </View>

        {/* Featured Carousel */}
        <FeaturedCarousel items={featured} autoIndex={carouselIndex} />

        {/* Channels Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Channel</Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        <ChannelList channels={channels} />

        {/* Korean TV Shows */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Korean TV Shows</Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        <MovieRow movies={koreanShows} />

        {/* Action Movies */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Action Movies</Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        <MovieRow movies={actionMovies} />

        {/* Comedy Movies */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Comedy</Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        <MovieRow movies={comedyMovies} />

        {/* Animation */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Animation</Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        <MovieRow movies={animationMovies} />

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  avatarPlaceholder: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: '#3A86FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  avatarText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  logo: {
    width: 100,
    height: 40,
  },
  heartButton: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 25,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  seeAll: {
    fontSize: 16,
    color: '#666',
  }
});
