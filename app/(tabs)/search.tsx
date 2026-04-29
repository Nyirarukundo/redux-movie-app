import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, FlatList, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, X, Clock, Play, Trash2 } from 'lucide-react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store';
import { searchMovies, addSearchTermAsync, clearSearchHistory, IMAGE_BASE_URL } from '../../store/slices/movieSlice';
import { useRouter } from 'expo-router';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { 
    searchResults = [], 
    searchHistory = [], 
    watchedMovies = [] 
  } = useSelector((state: RootState) => state.movies);

  const handleSearch = (text: string) => {
    setQuery(text);
    if (text.length > 2) {
      dispatch(searchMovies(text));
    }
  };

  const onSearchSubmit = () => {
    if (query.trim()) {
      dispatch(addSearchTermAsync(query));
      dispatch(searchMovies(query));
    }
  };

  const renderMovieItem = ({ item }: any) => (
    <TouchableOpacity 
      style={styles.movieCard}
      onPress={() => router.push(`/movie/${item.id}`)}
    >
      <Image
        source={{ uri: item.poster_path ? `${IMAGE_BASE_URL}${item.poster_path}` : 'https://via.placeholder.com/150x225' }}
        style={styles.movieImage}
      />
      <View style={styles.movieInfo}>
        <Text style={styles.movieTitle} numberOfLines={1}>{item.title || item.name}</Text>
        <Text style={styles.movieYear}>{item.release_date?.split('-')[0] || 'N/A'}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchBar}>
          <Search size={20} color="#999" />
          <TextInput
            style={styles.input}
            placeholder="Search movies..."
            placeholderTextColor="#999"
            value={query}
            onChangeText={handleSearch}
            onSubmitEditing={onSearchSubmit}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <X size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {query.length === 0 ? (
          <>
            {/* Search History */}
            {searchHistory.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Recent Searches</Text>
                  <TouchableOpacity onPress={() => dispatch(clearSearchHistory())}>
                    <Trash2 size={18} color="#999" />
                  </TouchableOpacity>
                </View>
                <View style={styles.historyContainer}>
                  {searchHistory?.map((item, index) => (
                    <TouchableOpacity 
                      key={index} 
                      style={styles.historyItem}
                      onPress={() => handleSearch(item)}
                    >
                      <Clock size={16} color="#999" style={{ marginRight: 8 }} />
                      <Text style={styles.historyText}>{item}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* Watched Movies */}
            {watchedMovies.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Continue Watching</Text>
                <FlatList
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  data={watchedMovies}
                  keyExtractor={(item) => item.id.toString()}
                  renderItem={({ item }) => (
                    <TouchableOpacity 
                      style={styles.watchedCard}
                      onPress={() => router.push(`/movie/${item.id}`)}
                    >
                      <Image
                        source={{ uri: `${IMAGE_BASE_URL}${item.poster_path}` }}
                        style={styles.watchedImage}
                      />
                      <View style={styles.playIconContainer}>
                        <Play size={24} color="#fff" fill="#fff" />
                      </View>
                      <Text style={styles.watchedTitle} numberOfLines={1}>{item.title || item.name}</Text>
                    </TouchableOpacity>
                  )}
                  contentContainerStyle={styles.watchedList}
                />
              </View>
            )}
            
            {searchHistory.length === 0 && watchedMovies.length === 0 && (
              <View style={styles.emptyContainer}>
                <Search size={60} color="#eee" />
                <Text style={styles.emptyText}>Find your favorite movies</Text>
              </View>
            )}
          </>
        ) : (
          <View style={styles.resultsContainer}>
            <Text style={styles.resultsTitle}>Search Results</Text>
            <FlatList
              data={searchResults}
              keyExtractor={(item) => item.id.toString()}
              renderItem={renderMovieItem}
              scrollEnabled={false}
              numColumns={2}
              columnWrapperStyle={styles.row}
            />
          </View>
        )}
      </ScrollView>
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
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F3F5',
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 50,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#333',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  section: {
    marginTop: 25,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  historyContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#eee',
  },
  historyText: {
    color: '#666',
    fontSize: 14,
  },
  watchedList: {
    paddingTop: 15,
    gap: 15,
  },
  watchedCard: {
    width: 140,
  },
  watchedImage: {
    width: 140,
    height: 200,
    borderRadius: 15,
  },
  playIconContainer: {
    position: 'absolute',
    top: 80,
    left: 55,
    backgroundColor: 'rgba(58, 134, 255, 0.8)',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  watchedTitle: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  resultsContainer: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 20,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  movieCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 15,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  movieImage: {
    width: '100%',
    height: 220,
  },
  movieInfo: {
    padding: 10,
  },
  movieTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  movieYear: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  emptyContainer: {
    flex: 1,
    marginTop: 100,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.5,
  },
  emptyText: {
    marginTop: 20,
    fontSize: 18,
    color: '#666',
  },
});
