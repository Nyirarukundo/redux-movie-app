import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { IMAGE_BASE_URL } from '../../store/slices/movieSlice';
import { useRouter } from 'expo-router';
import { ChevronRight, Play } from 'lucide-react-native';

export default function HistoryScreen() {
  const { watchedMovies = [] } = useSelector((state: RootState) => state.movies);
  const router = useRouter();

  const renderItem = ({ item }: any) => (
    <TouchableOpacity 
      style={styles.itemContainer}
      onPress={() => router.push(`/movie/${item.id}`)}
    >
      <Image
        source={{ uri: `${IMAGE_BASE_URL}${item.poster_path}` }}
        style={styles.image}
      />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>{item.title || item.name}</Text>
        <Text style={styles.details}>Watched on Flick Finder</Text>
        <View style={styles.playRow}>
          <Play size={14} color="#3A86FF" fill="#3A86FF" />
          <Text style={styles.playText}>Resume</Text>
        </View>
      </View>
      <ChevronRight size={20} color="#ccc" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Watch History</Text>
        <Text style={styles.headerSubtitle}>{watchedMovies.length} movies watched</Text>
      </View>

      <FlatList
        data={watchedMovies}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>You haven't watched any movies yet.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  list: {
    padding: 20,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 12,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  image: {
    width: 70,
    height: 100,
    borderRadius: 10,
  },
  info: {
    flex: 1,
    marginLeft: 15,
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  details: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  playRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 6,
  },
  playText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#3A86FF',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
});
