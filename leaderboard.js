const Leaderboard = {
    KEY: 'color-clash-scores',

    getScores() {
        const scores = localStorage.getItem(this.KEY);
        return scores ? JSON.parse(scores) : [];
    },

    saveScore(name, score) {
        const scores = this.getScores();
        const finalName = name || 'Anonymous';

        const existingIndex = scores.findIndex(s => s.name === finalName);

        if (existingIndex !== -1)
        {
            if (score > scores[existingIndex].score)
            {
                scores[existingIndex].score = score;
                scores[existingIndex].date = new Date().toLocaleDateString();
            }
        }
        else
        {
            scores.push({
                name: finalName,
                score: score,
                date: new Date().toLocaleDateString()
            });
        }
        scores.sort((a, b) => b.score - a.score);

        const top10 = scores.slice(0, 10);
        localStorage.setItem(this.KEY, JSON.stringify(top10));
        return top10;
    },

    render(listElement) {
        if (!listElement) return;

        const scores = this.getScores();
        listElement.innerHTML = scores.map((entry, index) => `
            <li class="score-entry">
                <span class="rank">#${index + 1}</span>
                <span class="name">${entry.name}</span>
                <span class="score">${entry.score}</span>
            </li>
        `).join('');

        if (scores.length === 0) {
            listElement.innerHTML = '<li class="score-entry" style="justify-content:center;">No scores yet!</li>';
        }
    }
};
