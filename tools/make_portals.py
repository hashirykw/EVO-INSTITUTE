APP='''<div class="app hide">
  <aside class="side"><a class="brand" href="/"><img src="/assets/img/evo-logo-white.webp" alt="EVO" style="height:64px;width:auto"></a>
    <div class="who"></div><nav aria-label="Portal"></nav>
    <div class="bottom"><a class="btn sm glass block" href="/">Back to the website</a><button class="btn sm ghost block" data-out style="--fg:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.3)">Sign out</button></div></aside>
  <section class="main paper" data-tone="paper"></section>
  <nav class="app-dock" aria-label="Portal"></nav>
</div>'''
def page(role, title, desc, path, h1a, h1b, lead, items, idlabel, idph, fills, bg, extra=''):
    lis=''.join(f'<li><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 10l4 4 8-8"/></svg><span><b>{a}</b>{b}</span></li>' for a,b in items)
    fl=''.join(f'<button type="button" class="chip" data-fill="{v}">{k}</button>' for k,v in fills)
    meta='{"title":"%s","desc":"%s","path":"%s","tone":"night","id":"%s","nofoot":true,"scripts":"<script src=\\"/assets/js/portal.js?v={{V}}\\"></script>"}'%(title,desc,path,role)
    return f'''<!--{meta}-->
<div data-app="{role}">
<section class="auth" data-tone="night">
  <div class="auth-side night">
    <div class="bg"><img src="{bg}" alt=""></div>
    <span class="eyebrow">EVO Institute · {title.split(' · ')[0]}</span>
    <h1 class="split-l">{h1a} <span class="it">{h1b}</span></h1>
    <p class="lead" style="max-width:44ch">{lead}</p>
    <ul>{lis}</ul>
  </div>
  <div class="auth-main night">
    <div class="glow" style="width:420px;height:420px;right:-80px;top:10%"></div>
    <div class="auth-card card n">
      <span class="eyebrow">Sign in</span>
      <h2>Welcome <span class="it o">back.</span></h2>
      <p class="sub">Use the ID and password EVO's front desk gave you.</p>
      <form class="form" novalidate>
        <div class="fld"><label for="aid">{idlabel}</label><input class="inp" id="aid" name="id" autocomplete="username" placeholder="{idph}" required><span class="er">That ID and password don't match. Check both and try again.</span></div>
        <div class="fld"><label for="apw">Password</label><div class="pw"><input class="inp" id="apw" name="pw" type="password" autocomplete="current-password" placeholder="••••••••" required><button type="button" aria-label="Show password"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10z"/><circle cx="10" cy="10" r="2.4"/></svg></button></div></div>
        <button class="btn primary block">Sign in</button>
      </form>
      <div class="demo-cred"><span class="eyebrow" style="color:#ffb27a">Try the preview</span><span>Tap an account to fill it in. Password <code>EVO-DEMO</code>.</span><div class="btn-row" style="gap:6px">{fl}</div></div>
      {extra}
    </div>
  </div>
</section>
{APP}
</div>'''
open('tools/pages/portal.html','w').write(page('student','Student portal · EVO Institute','Sign in to the EVO student portal: timetable, lectures, protected notes, AI checks, results, rank and fees.','/portal','Your term,','in one place.','Everything between classes: the timetable, recorded lectures, watermarked notes, AI checks, results, your rank and fee slips.',
 [('AI checker','5 practice checks and 1 test every month'),('Protected notes','Watermarked with your ID'),('Results & rank','Starter to Diamond, privacy switch included'),('Fees','Upload slips, print receipts')],'Student ID','EVO-0001',[('Student · EVO-0001','EVO-0001'),('Student · EVO-0003','EVO-0003')],'/assets/img/photos/lecture-hall.webp',
 '<div class="or">New to EVO?</div><a class="btn glass block" href="/register#demo">Create a demo account</a>'))
open('tools/pages/parent.html','w').write(page('parent','Parent portal · EVO Institute','EVO parent portal: results, class position, attendance with absence warnings, fees and messages for every child.','/parent','Every child,','one login.','Results, position and attendance for each of your children at EVO, with a warning after three missed classes, fee status and a direct line to the team.',
 [('Several children','Switch between them in one tap'),('Attendance alerts','A warning after 3 missed classes'),('Results & position','Test by test, subject by subject'),('Message EVO','Reach the front desk or a teacher')],'Parent ID','P-1001',[('Parent · 2 children','P-1001'),('Parent · P-1002','P-1002')],'/assets/img/photos/garden-talk.webp',
 '<p class="small" style="margin-top:16px;color:#b8afa2">Your Parent ID is shown inside your child’s student portal, under Profile.</p>'))
open('tools/pages/teachers.html','w').write(page('teacher','Teacher desk · EVO Institute','EVO teacher desk: attendance, marks, AI test approvals, students and announcements. Apply to teach at EVO.','/teachers','The teacher','desk.','Take attendance, publish marks, approve AI-checked tests before they go back to students, and post to your classes.',
 [('Attendance','One tap per student'),('Marks','Publish to students and parents together'),('AI test approvals','Check, change, approve'),('Announcements','Straight to your subject')],'Teacher ID','T-01',[('Sir Zaid Ayaz · T-01','T-01'),('Sir Osama Musani · T-03','T-03'),('Sir Daniyal Aslam · T-04','T-04')],'/assets/img/photos/boardroom.webp',
 '<div class="or">Not on the faculty yet?</div><a class="btn glass block" href="/register#teach">Apply to teach at EVO</a>'))
