import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
  ScrollView,
} from 'react-native';
import { submitVote, getCandidates } from '../services/votingService';

interface Candidate {
  id: number;
  name: string;
  party: string;
  votes: number;
}

interface VoteResponse {
  success: boolean;
  message?: string;
}

export default function VotingScreen() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    loadCandidates();
  }, []);

  const loadCandidates = async () => {
    try {
      const data = await getCandidates();
      setCandidates(data || []);
    } catch (error) {
      console.error('Load candidates error:', error);
      Alert.alert('Error', 'Failed to load candidates');
    } finally {
      setLoading(false);
    }
  };

  const getTotalVotes = (): number => {
    return candidates.reduce((sum, candidate) => sum + (candidate.votes || 0), 0);
  };

  const getVotePercentage = (votes: number): string => {
    const total = getTotalVotes();
    return total > 0 ? ((votes / total) * 100).toFixed(1) : '0.0';
  };

  const handlePreview = () => {
    if (!selectedCandidate) {
      Alert.alert('Select Candidate', 'Please select a candidate to vote');
      return;
    }
    setShowPreview(true);
  };

  const handleVote = async () => {
    if (!selectedCandidate) {
      Alert.alert('Error', 'No candidate selected');
      return;
    }

    setSubmitting(true);
    try {
      const response: VoteResponse = await submitVote(selectedCandidate.id);
      if (response.success) {
        setShowPreview(false);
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
      console.error('Vote submission error:', error);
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
            activeOpacity={0.7}
          >
            <View style={styles.radioButton}>
              {selectedCandidate?.id === item.id && (
                <View style={styles.radioButtonInner} />
              )}
            </View>
            <View style={styles.candidateInfo}>
              <Text style={styles.candidateName}>{item.name}</Text>
              <Text style={styles.candidateParty}>{item.party}</Text>
              <View style={styles.progressContainer}>
                <View style={styles.progressBarBackground}>
                  <View
                    style={[
                      styles.progressBar,
                      { width: `${getVotePercentage(item.votes)}%` },
                    ]}
                  />
                </View>
                <Text style={styles.voteCount}>
                  {item.votes} votes ({getVotePercentage(item.votes)}%)
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
        scrollEnabled
        style={styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No candidates available</Text>
        }
      />

      <TouchableOpacity
        style={[styles.submitButton, !selectedCandidate && styles.disabledButton]}
        onPress={handlePreview}
        disabled={!selectedCandidate}
        activeOpacity={0.8}
      >
        <Text style={styles.submitButtonText}>Preview Vote</Text>
      </TouchableOpacity>

      <Modal
        visible={showPreview}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPreview(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Confirm Your Vote</Text>

            <ScrollView style={styles.previewContainer} showsVerticalScrollIndicator>
              <View style={styles.previewCard}>
                <Text style={styles.previewLabel}>Voting For:</Text>
                <Text style={styles.previewName}>{selectedCandidate?.name}</Text>
                <Text style={styles.previewParty}>{selectedCandidate?.party}</Text>
              </View>

              <View style={styles.allCandidatesPreview}>
                <Text style={styles.previewLabel}>Current Vote Count:</Text>
                {candidates.map((candidate) => (
                  <View
                    key={candidate.id}
                    style={[
                      styles.previewCandidateRow,
                      selectedCandidate?.id === candidate.id &&
                        styles.previewCandidateRowSelected,
                    ]}
                  >
                    <Text style={styles.previewCandidateName}>
                      {candidate.name}
                    </Text>
                    <View style={styles.voteStats}>
                      <Text style={styles.previewVoteCount}>
                        {candidate.votes} votes
                      </Text>
                      <Text style={styles.previewVotePercentage}>
                        {getVotePercentage(candidate.votes)}%
                      </Text>
                    </View>
                  </View>
                ))}
              </View>

              <Text style={styles.warningText}>
                ⚠️ This action cannot be undone. Your vote will be recorded
                anonymously.
              </Text>
            </ScrollView>

            <View style={styles.modalButtonContainer}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowPreview(false)}
                disabled={submitting}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.confirmButton, submitting && styles.disabledButton]}
                onPress={handleVote}
                disabled={submitting}
                activeOpacity={0.8}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.confirmButtonText}>Confirm Vote</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  progressContainer: {
    marginTop: 8,
  },
  progressBarBackground: {
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#007AFF',
  },
  voteCount: {
    fontSize: 12,
    color: '#666',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  previewContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
    maxHeight: '70%',
  },
  previewCard: {
    backgroundColor: '#e3f2fd',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  previewLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  previewName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  previewParty: {
    fontSize: 14,
    color: '#666',
  },
  allCandidatesPreview: {
    marginBottom: 20,
  },
  previewCandidateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    marginBottom: 8,
  },
  previewCandidateRowSelected: {
    backgroundColor: '#e3f2fd',
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  previewCandidateName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  voteStats: {
    alignItems: 'flex-end',
  },
  previewVoteCount: {
    fontSize: 12,
    color: '#666',
  },
  previewVotePercentage: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    marginTop: 2,
  },
  warningText: {
    fontSize: 13,
    color: '#d32f2f',
    textAlign: 'center',
    backgroundColor: '#ffebee',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  modalButtonContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#ddd',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
    marginTop: 20,
  },
});
