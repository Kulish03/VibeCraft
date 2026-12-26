import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  GitCompare,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  Sparkles,
  Layers,
  Lightbulb,
} from 'lucide-react';
import api from '../services/api';

const CodeCompareModal = ({ baseReview, allReviews = [], onClose }) => {
  const [selectedBaseId, setSelectedBaseId] = useState(baseReview?._id || '');
  const [comparisonId, setComparisonId] = useState('');
  const [revisedCode, setRevisedCode] = useState('');
  const [compareMode, setCompareMode] = useState('review'); // 'review' | 'custom'
  const [loading, setLoading] = useState(false);
  const [comparisonResult, setComparisonResult] = useState(null);
  const [error, setError] = useState('');

  // Default comparison to another review of the same language if available
  useEffect(() => {
    if (baseReview) {
      setSelectedBaseId(baseReview._id);
      const other =
        allReviews.find((r) => r._id !== baseReview._id && r.programmingLanguage === baseReview.programmingLanguage) ||
        allReviews.find((r) => r._id !== baseReview._id);
      setComparisonId(other ? other._id : '');
      setComparisonResult(null);
      setError('');
    }
  }, [baseReview, allReviews]);

  const handleBaseChange = (newBaseId) => {
    setSelectedBaseId(newBaseId);
    setComparisonResult(null);
    setError('');
    if (newBaseId === comparisonId) {
      const nextAlt = allReviews.find((r) => r._id !== newBaseId);
      setComparisonId(nextAlt ? nextAlt._id : '');
    }
  };

  const handleComparisonChange = (newCompId) => {
    setComparisonId(newCompId);
    setComparisonResult(null);
    setError('');
  };

  const handleModeSwitch = (mode) => {
    setCompareMode(mode);
    setComparisonResult(null);
    setError('');
  };

  const handleRunComparison = async () => {
    setError('');
    setLoading(true);
    setComparisonResult(null);

    try {
      const payload = {
        baseReviewId: selectedBaseId,
      };

      if (compareMode === 'review') {
        if (!comparisonId) {
          setError('Please select a comparison review.');
          setLoading(false);
          return;
        }
        payload.comparisonReviewId = comparisonId;
      } else {
        if (!revisedCode.trim()) {
          setError('Please provide revised source code to compare.');
          setLoading(false);
          return;
        }
        payload.revisedCode = revisedCode.trim();
        payload.originalCode = allReviews.find((r) => r._id === selectedBaseId)?.sourceCode || '';
        payload.programmingLanguage = allReviews.find((r) => r._id === selectedBaseId)?.programmingLanguage || 'python';
      }

      const res = await api.post('/reviews/compare', payload);
      if (res.data.success) {
        setComparisonResult(res.data.comparison);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Comparison failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const currentBaseReview = allReviews.find((r) => r._id === selectedBaseId) || baseReview;
  const currentCompReview = allReviews.find((r) => r._id === comparisonId);

  return (
    <AnimatePresence>
      <div className="modal-backdrop" onClick={onClose}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="modal-content"
          style={{ maxWidth: '960px' }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="modal-header">
            <div className="modal-title-group">
              <div className="brand-icon-wrapper" style={{ width: '2rem', height: '2rem' }}>
                <GitCompare size={16} />
              </div>
              <h2 className="modal-title">Code Version Comparison & Evolution Audit</h2>
            </div>
            <button className="modal-close-btn" onClick={onClose}>
              <X size={20} />
            </button>
          </div>

          <div className="modal-body">
            {/* Mode Selector & Review Pickers */}
            <div className="section-card" style={{ marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    className={`filter-pill ${compareMode === 'review' ? 'active' : ''}`}
                    onClick={() => handleModeSwitch('review')}
                  >
                    Compare 2 Saved Reviews
                  </button>
                  <button
                    className={`filter-pill ${compareMode === 'custom' ? 'active' : ''}`}
                    onClick={() => handleModeSwitch('custom')}
                  >
                    Compare with New Draft Code
                  </button>
                </div>

                <button
                  className="btn btn-primary"
                  onClick={handleRunComparison}
                  disabled={loading}
                  style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                >
                  <Sparkles size={14} />
                  <span>{loading ? 'Evaluating Evolution...' : 'Run Comparison'}</span>
                </button>
              </div>

              {/* Dropdowns */}
              <div style={{ display: 'grid', gridTemplateColumns: compareMode === 'review' ? '1fr auto 1fr' : '1fr', gap: '0.75rem', alignItems: 'center' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>
                    Original Version (Base)
                  </label>
                  <select
                    value={selectedBaseId}
                    onChange={(e) => handleBaseChange(e.target.value)}
                    className="select-control"
                    style={{ width: '100%' }}
                  >
                    {allReviews.map((r) => (
                      <option key={r._id} value={r._id}>
                        [{r.programmingLanguage.toUpperCase()}] {r.title} ({r.overallScore}/100)
                      </option>
                    ))}
                  </select>
                </div>

                {compareMode === 'review' && (
                  <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '1.25rem' }}>
                    <ArrowRight size={20} color="var(--primary-600)" />
                  </div>
                )}

                {compareMode === 'review' && (
                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>
                      Revised Version (Comparison)
                    </label>
                    <select
                      value={comparisonId}
                      onChange={(e) => handleComparisonChange(e.target.value)}
                      className="select-control"
                      style={{ width: '100%' }}
                    >
                      <option value="">-- Choose comparison review --</option>
                      {allReviews
                        .filter((r) => r._id !== selectedBaseId)
                        .map((r) => (
                          <option key={r._id} value={r._id}>
                            [{r.programmingLanguage.toUpperCase()}] {r.title} ({r.overallScore}/100)
                          </option>
                        ))}
                    </select>
                  </div>
                )}
              </div>

              {compareMode === 'custom' && (
                <div style={{ marginTop: '1rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>
                    Revised Source Code Input
                  </label>
                  <textarea
                    rows={6}
                    placeholder="Paste revised code version to audit against original..."
                    value={revisedCode}
                    onChange={(e) => setRevisedCode(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.85rem',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-app)',
                      color: 'var(--text-primary)',
                      resize: 'vertical',
                    }}
                  />
                </div>
              )}
            </div>

            {/* Error Banner */}
            {error && (
              <div className="auth-alert auth-alert-error" style={{ marginBottom: '1rem' }}>
                <AlertTriangle size={16} />
                <span>{error}</span>
              </div>
            )}

            {/* Comparison Results Card */}
            {comparisonResult && (() => {
              const delta = Number.isFinite(Number(comparisonResult.scoreDelta)) ? Number(comparisonResult.scoreDelta) : 0;
              const baseScore = Number.isFinite(Number(comparisonResult.baseScore))
                ? Number(comparisonResult.baseScore)
                : currentBaseReview?.overallScore ?? '—';
              const revisedScore = Number.isFinite(Number(comparisonResult.revisedScore))
                ? Number(comparisonResult.revisedScore)
                : currentCompReview?.overallScore ?? '—';

              const isImproved = delta > 0;
              const isRegression = delta < 0;

              const bannerTheme = isImproved
                ? { bg: '#ECFDF5', border: '#A7F3D0', text: '#065F46', badge: 'badge-success', label: 'Improvement' }
                : isRegression
                  ? { bg: '#FEF2F2', border: '#FECACA', text: '#991B1B', badge: 'badge-danger', label: 'Regression' }
                  : { bg: '#F8FAFC', border: '#CBD5E1', text: '#334155', badge: 'badge-neutral', label: 'No Score Change' };

              const olderIssues = comparisonResult.olderIssues || [];
              const fixedIssues = comparisonResult.fixedIssues || [];
              const unresolvedIssues = comparisonResult.unresolvedIssues || [];
              const newIssues = comparisonResult.newIssues || [];

              const issueBuckets = [
                {
                  key: 'older',
                  title: `Older Version Issues (${olderIssues.length})`,
                  items: olderIssues,
                  icon: <AlertCircle size={16} color="#475569" />,
                  topColor: '#64748B',
                  titleColor: '#334155',
                  cardBg: '#F8FAFC',
                  cardBorder: '#E2E8F0',
                  badgePrefix: '📌',
                  emptyText: 'No defects were recorded in the older version.',
                  emptyColor: 'var(--text-muted)',
                },
                {
                  key: 'fixed',
                  title: `Fixed Issues (${fixedIssues.length})`,
                  items: fixedIssues,
                  icon: <CheckCircle2 size={16} color="var(--success)" />,
                  topColor: 'var(--success)',
                  titleColor: '#065F46',
                  cardBg: '#F0FDF4',
                  cardBorder: '#BBF7D0',
                  badgePrefix: '✅',
                  emptyText: 'No previous defects were confirmed as resolved in this revision.',
                  emptyColor: 'var(--text-muted)',
                },
                {
                  key: 'unresolved',
                  title: `Issues Left to Be Resolved (${unresolvedIssues.length})`,
                  items: unresolvedIssues,
                  icon: <Clock size={16} color="#D97706" />,
                  topColor: '#F59E0B',
                  titleColor: '#92400E',
                  cardBg: '#FFFBEB',
                  cardBorder: '#FDE68A',
                  badgePrefix: '⏳',
                  emptyText: 'All previously detected issues have been addressed!',
                  emptyColor: 'var(--success)',
                },
                {
                  key: 'new',
                  title: `Newly Introduced Issues (${newIssues.length})`,
                  items: newIssues,
                  icon: <AlertTriangle size={16} color="var(--danger)" />,
                  topColor: 'var(--danger)',
                  titleColor: '#991B1B',
                  cardBg: '#FEF2F2',
                  cardBorder: '#FECACA',
                  badgePrefix: '⚠️',
                  emptyText: 'Clean revision. No new bugs or regressions detected!',
                  emptyColor: 'var(--success)',
                },
              ];

              return (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
                >
                  {/* Score Delta Banner */}
                  <div
                    className="section-card"
                    style={{
                      background: bannerTheme.bg,
                      border: `1px solid ${bannerTheme.border}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '1.25rem 1.5rem',
                      gap: '1rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {isImproved ? (
                          <TrendingUp size={22} color="var(--success)" />
                        ) : isRegression ? (
                          <TrendingDown size={22} color="var(--danger)" />
                        ) : (
                          <Minus size={22} color="#475569" />
                        )}
                        <span style={{ fontSize: '1.15rem', fontWeight: 800, color: bannerTheme.text }}>
                          Score Evolution: {delta > 0 ? `+${delta}` : delta} Points
                        </span>
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        Base Score: {baseScore}/100 ➔ Revised Score: {revisedScore}/100
                        {comparisonResult.isIdenticalCode && ' • Note: Source code is identical between versions'}
                      </div>
                    </div>

                    <span className={`badge ${bannerTheme.badge}`} style={{ fontSize: '0.9rem' }}>
                      {bannerTheme.label}
                    </span>
                  </div>

                  {/* Summary */}
                  <div className="section-card">
                    <div className="section-card-title">
                      <Sparkles size={16} color="var(--primary-600)" />
                      <span>Evolution Summary</span>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      {comparisonResult.summary}
                    </p>
                  </div>

                  {/* 4-Quadrant Issue Tracking Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
                    {issueBuckets.map((bucket) => (
                      <div key={bucket.key} className="section-card" style={{ borderTop: `3px solid ${bucket.topColor}` }}>
                        <div className="section-card-title" style={{ color: bucket.titleColor }}>
                          {bucket.icon}
                          <span>{bucket.title}</span>
                        </div>
                        {bucket.items.length > 0 ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {bucket.items.map((item, idx) => (
                              <div
                                key={idx}
                                style={{
                                  background: bucket.cardBg,
                                  padding: '0.65rem 0.75rem',
                                  borderRadius: '4px',
                                  border: `1px solid ${bucket.cardBorder}`,
                                }}
                              >
                                <div style={{ fontWeight: 700, fontSize: '0.85rem', color: bucket.titleColor }}>
                                  {bucket.badgePrefix} {item.severity ? `[${item.severity}] ` : ''}{item.title}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem', lineHeight: 1.45 }}>
                                  {item.explanation}
                                </div>
                                {item.debuggingHint && (
                                  <div style={{ fontSize: '0.78rem', color: '#92400E', marginTop: '0.25rem', fontStyle: 'italic' }}>
                                    Hint: {item.debuggingHint}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p style={{ fontSize: '0.85rem', color: bucket.emptyColor, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            {bucket.emptyColor === 'var(--success)' && <CheckCircle2 size={15} />}
                            <span>{bucket.emptyText}</span>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Quality Evolution Narrative */}
                  {comparisonResult.qualityEvolution && (
                    <div className="section-card">
                      <div className="section-card-title">
                        <Layers size={16} color="var(--primary-600)" />
                        <span>Quality &amp; Maintainability Evolution</span>
                      </div>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                        {comparisonResult.qualityEvolution}
                      </p>
                    </div>
                  )}

                  {/* Actionable Recommendations */}
                  {Array.isArray(comparisonResult.recommendations) && comparisonResult.recommendations.length > 0 && (
                    <div className="section-card">
                      <div className="section-card-title">
                        <Lightbulb size={16} color="var(--primary-600)" />
                        <span>Recommended Next Steps</span>
                      </div>
                      <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        {comparisonResult.recommendations.map((rec, idx) => (
                          <li key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                            {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </motion.div>
              );
            })()}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CodeCompareModal;
