import React, { useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Heart } from 'lucide-react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../../store';
import { fetchFeaturedMovies, fetchKoreanShows } from '../../store/slices/movieSlice';
import FeaturedCarousel from '../../components/FeaturedCarousel';
import ChannelList from '../../components/ChannelList';
import MovieRow from '../../components/MovieRow';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { featured, koreanShows, channels, status } = useSelector((state: RootState) => state.movies);
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
    } else {
      dispatch(fetchFeaturedMovies());
      dispatch(fetchKoreanShows());

      // Auto-refresh every 3 minutes (180,000 ms)
      const interval = setInterval(() => {
        dispatch(fetchFeaturedMovies());
        console.log('Refreshing movies...');
      }, 180000);

      return () => clearInterval(interval);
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
          <Image
            source={{ uri: 'https://randomuser.me/api/portraits/women/44.jpg' }}
            style={styles.profilePic}
          />
          <Image
            source={{ uri: 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Disney%2B_logo.svg' }}
            style={styles.logo}
            resizeMode="contain"
          />
          <TouchableOpacity style={styles.heartButton}>
            <Heart size={24} color="#FF4D6D" fill="#FF4D6D" />
          </TouchableOpacity>
        </View>

        {/* Featured Carousel */}
        <FeaturedCarousel items={featured} />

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
  profilePic: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    borderWidth: 2,
    borderColor: '#fff',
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
