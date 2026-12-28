<script setup lang="ts">
import { useData } from 'vitepress';

const { frontmatter } = useData();
</script>

<template>
  <section class="v5-gutter">
    <div class="v5-wrap v5-hero">
      <h1>{{ frontmatter.hero.title }}</h1>
      <div>
        <p>{{ frontmatter.hero.lead }}</p>
        <a class="v5-button" :href="frontmatter.hero.action.link">{{ frontmatter.hero.action.text }}</a>
      </div>
    </div>
  </section>
</template>
