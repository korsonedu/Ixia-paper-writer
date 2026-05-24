#!/usr/bin/env node

/**
 * 风格分析器
 * 用法: node analyze-style.mjs ./papers/
 *       node analyze-style.mjs paper1.txt paper2.txt paper3.txt
 *
 * 输入: 目录（含.txt文件）或多个.txt文件路径
 * 输出: JSON格式的风格画像卡
 */

import { readFileSync, readdirSync, statSync } from 'fs';
import { join, resolve } from 'path';

// ============================================================
// 停用词（排除功能词，保留学术词）
// ============================================================

const STOP_WORDS = new Set([
  '的', '了', '是', '在', '和', '有', '也', '就', '不', '都',
  '对', '这', '那', '与', '为', '上', '下', '中', '来', '去',
  '被', '把', '从', '到', '一', '个', '人', '他', '她', '它',
  '我', '你', '们', '其', '所', '之', '而', '但', '或', '又',
  '如', '若', '则', '因', '故', '虽', '然', '且', '已', '于',
  '等', '能', '可', '会', '要', '将', '没', '很', '还', '更',
  '这个', '那个', '什么', '怎么', '为什么', '可以', '没有', '因为',
  '所以', '但是', '如果', '虽然', '然而', '因此', '通过', '以及',
]);

// ============================================================
// 核心分析函数
// ============================================================

/**
 * 分句（按句号/问号/感叹号/分号）
 */
function splitSentences(text) {
  return text
    .split(/[。？！；\n]/)
    .map(s => s.replace(/^\s+|\s+$/g, ''))
    .filter(s => s.length > 0);
}

/**
 * 分段
 */
function splitParagraphs(text) {
  return text
    .split(/\n\s*\n/)
    .map(p => p.trim())
    .filter(p => p.length > 0);
}

/**
 * 简单中文分词（按标点和空格切分，取连续中文字符作为"词"）
 */
function tokenize(text) {
  const tokens = text.match(/[一-鿿]{2,}/g) || [];
  return tokens.filter(t => !STOP_WORDS.has(t) && t.length >= 2);
}

/**
 * 统计词频
 */
function wordFrequency(tokens) {
  const freq = {};
  for (const t of tokens) {
    freq[t] = (freq[t] || 0) + 1;
  }
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([word, count]) => ({ word, count }));
}

/**
 * 提取连接词偏好
 */
function extractConnectors(text) {
  const connectors = [
    '然而', '因此', '所以', '但是', '而且', '同时', '另外',
    '此外', '总之', '换言之', '也就是说', '具体而言',
    '就此而言', '在这个意义上', '从这个角度来看',
    '进一步', '事实上', '实际上', '反过来说', '相比之下',
    '与此相对', '在此基础上', '基于此', '由此可见',
    '尽管如此', '即便如此', '归根结底', '追根溯源',
  ];
  const found = [];
  for (const c of connectors) {
    const count = (text.match(new RegExp(c, 'g')) || []).length;
    if (count > 0) {
      found.push({ word: c, count });
    }
  }
  return found.sort((a, b) => b.count - a.count);
}

/**
 * 分析句式特征
 */
function analyzeSentences(text) {
  const sentences = splitSentences(text);
  const lengths = sentences.map(s => s.replace(/[^一-鿿]/g, '').length);
  const avg = lengths.length > 0 ? Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length) : 0;
  const short = lengths.filter(l => l < 15).length;
  const medium = lengths.filter(l => l >= 15 && l <= 40).length;
  const long = lengths.filter(l => l > 40).length;
  const total = lengths.length || 1;

  return {
    avg_sentence_length: avg,
    distribution: {
      short_pct: Math.round(short / total * 100),
      medium_pct: Math.round(medium / total * 100),
      long_pct: Math.round(long / total * 100),
    },
    total_sentences: sentences.length,
  };
}

/**
 * 分析引用习惯
 */
function analyzeCitations(text) {
  const charCount = text.replace(/\s/g, '').length;
  const citations = text.match(/（[^）]*\d{4}[^）]*）|\[[^\]]*\d+[^\]]*\]/g) || [];
  const footnotes = text.match(/¹|²|³|⁴|⁵|⁶|⁷|⁸|⁹|⁰/g) || [];
  const totalCites = citations.length + footnotes.length;
  const density = charCount > 0 ? (totalCites / charCount * 1000).toFixed(1) : 0;

  return {
    citation_density: parseFloat(density),
    total_citations: totalCites,
    parenthetical: citations.length,
    footnotes: footnotes.length,
  };
}

/**
 * 分析标点偏好
 */
function analyzePunctuation(text) {
  const commas = (text.match(/，/g) || []).length;
  const periods = (text.match(/。/g) || []).length;
  const semicolons = (text.match(/；/g) || []).length;
  const colons = (text.match(/：/g) || []).length;
  const dashes = (text.match(/——/g) || []).length;
  const total = commas + periods || 1;

  return {
    comma_period_ratio: parseFloat((commas / (periods || 1)).toFixed(1)),
    semicolons_per_1000: parseFloat((semicolons / (text.length || 1) * 1000).toFixed(1)),
    colons_per_1000: parseFloat((colons / (text.length || 1) * 1000).toFixed(1)),
    dashes_count: dashes,
  };
}

/**
 * 分析段落结构
 */
function analyzeParagraphs(text) {
  const paragraphs = splitParagraphs(text);
  const lengths = paragraphs.map(p => p.replace(/\s/g, '').length);
  const avg = lengths.length > 0 ? Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length) : 0;

  return {
    avg_paragraph_length: avg,
    total_paragraphs: paragraphs.length,
  };
}

/**
 * 主分析函数
 */
function analyze(texts) {
  const combined = texts.join('\n\n');
  const tokens = tokenize(combined);

  return {
    vocabulary: {
      top20_words: wordFrequency(tokens),
      connectors: extractConnectors(combined),
    },
    sentences: analyzeSentences(combined),
    citations: analyzeCitations(combined),
    punctuation: analyzePunctuation(combined),
    paragraphs: analyzeParagraphs(combined),
  };
}

// ============================================================
// CLI 入口
// ============================================================

function getFiles(args) {
  const files = [];
  for (const arg of args) {
    const stat = statSync(arg);
    if (stat.isDirectory()) {
      const entries = readdirSync(arg)
        .filter(f => f.endsWith('.txt'))
        .map(f => join(arg, f));
      files.push(...entries);
    } else if (arg.endsWith('.txt')) {
      files.push(resolve(arg));
    }
  }
  return files;
}

function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error('用法: node analyze-style.mjs <目录或txt文件...>');
    process.exit(1);
  }

  const files = getFiles(args);
  if (files.length === 0) {
    console.error('错误: 未找到.txt文件');
    process.exit(1);
  }

  const texts = files.map(f => {
    try {
      return readFileSync(f, 'utf-8');
    } catch (e) {
      console.error(`警告: 无法读取 ${f}: ${e.message}`);
      return '';
    }
  }).filter(t => t.length > 0);

  if (texts.length === 0) {
    console.error('错误: 所有文件都为空或无法读取');
    process.exit(1);
  }

  const result = analyze(texts);
  result._meta = {
    files_analyzed: files.length,
    total_chars: texts.reduce((sum, t) => sum + t.replace(/\s/g, '').length, 0),
  };

  console.log(JSON.stringify(result, null, 2));
}

main();
