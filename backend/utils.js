function validateEmail(email) {
  return /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@(.+)$/.test(String(email).toLowerCase());
}
function normalizePhone(p) {
  if(!p) return '';
  return p.replace(/[^0-9]/g,'').replace(/^91/,'').slice(-10);
}
function normalizeEmail(e) {
  if(!e) return '';
  const lower = e.trim().toLowerCase();
  const parts = lower.split('@');
  if(parts.length !== 2) return lower;
  let local = parts[0];
  const domain = parts[1];
  if(domain === 'gmail.com' || domain === 'googlemail.com') {
    local = local.replace(/\./g,'');
  }
  return local + '@' + domain;
}
function levenshtein(a,b){
  if(!a) return b?b.length:0;
  if(!b) return a.length;
  const al=a.length, bl=b.length;
  const dp = Array.from({length:al+1}, (_,i)=> new Array(bl+1).fill(0));
  for(let i=0;i<=al;i++) dp[i][0]=i;
  for(let j=0;j<=bl;j++) dp[0][j]=j;
  for(let i=1;i<=al;i++){
    for(let j=1;j<=bl;j++){
      const cost = a[i-1]===b[j-1]?0:1;
      dp[i][j]=Math.min(dp[i-1][j]+1, dp[i][j-1]+1, dp[i-1][j-1]+cost);
    }
  }
  return dp[al][bl];
}

module.exports = { validateEmail, normalizePhone, normalizeEmail, levenshtein };
