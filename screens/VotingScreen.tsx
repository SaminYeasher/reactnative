import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { submitVote, getCandidates } from '../services/votingService';

export default function VotingScreen() {
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadCandidates();
  }, []);

  const loadCandidates = async () => {
    try {
      const data = await getCandidates();
      setCandidates(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load candidates');
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async () => {
    if (!selectedCandidate) {
      Alert.alert('Select Candidate', 'Please select a candidate to vote');
      return;
    }

    setSubmitting(true);
    try {
      const response = await submitVote(selectedCandidate.id);
      if (response.success) {
        Alert.alert('Success', 'Your vote has been recorded anonymously', [
          {
            text: 'OK',
            onPress: () => {
              setSelectedCandidate(null);
              loadCandidates();
            },
          },
        ]);
      } else {
        Alert.alert('Error', response.message || 'Failed to submit vote');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cast Your Vote</Text>
      <Text style={styles.subtitle}>Your vote is completely anonymous</Text>

      <FlatList
        data={candidates}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.candidateCard,
              selectedCandidate?.id === item.id && styles.selectedCard,
            ]}
            onPress={() => setSelectedCandidate(item)}
          >
            <View style={styles.radioButton}>
              {selectedCandidate?.id === item.id && (
                <View style={styles.radioButtonInner} />
              )}
            </View>
            <View style={styles.candidateInfo}>
              <Text style={styles.candidateName}>{item.name}</Text>
              <Text style={styles.candidateParty}>{item.party}</Text>
              <Text style={styles.voteCount}>Votes: {item.votes}</Text>
            </View>
          </TouchableOpacity>
        )}
        scrollEnabled={true}
        style={styles.list}
      />

      <TouchableOpacity
        style={[styles.submitButton, submitting && styles.disabledButton]}
        onPress={handleVote}
        disabled={submitting || !selectedCandidate}
      >
        {submitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitButtonText}>Submit Vote</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
    color: '#333',
    paddingHorizontal: 20,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  list: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  candidateCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ddd',
  },
  selectedCard: {
    borderColor: '#007AFF',
    backgroundColor: '#f0f8ff',
  },
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  radioButtonInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#007AFF',
  },
  candidateInfo: {
    flex: 1,
  },
  candidateName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  candidateParty: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  voteCount: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  submitButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    marginHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  disabledButton: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
