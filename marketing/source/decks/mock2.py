# Frames for the screens added for the audience packs.
src = open('mock.py').read().split("\nfor n in ['c-scan'")[0]
exec(src)

for n in ['u-awake', 'u-week', 'u-find', 'u-buddies', 'u-review', 'u-me', 'u-patterns', 'u-privacy', 'u-a2hs', 'u-squads', 'u-families', 'u-card', 'u-prizes',
          'u-landing', 'u-signup', 'a-share', 'a-event', 'a-target', 'a-more', 'a-classes', 'a-class', 'a-certs', 'a-settings', 'a-public']:
    phone(n)
phone('u-landing', light=False)
phone('u-awake', light=False)

def poster(name, width, radius=34, light=True):
    s = Image.open(RAW + name + '.png').convert('RGB')
    s = s.resize((width, round(s.height * width / s.width)), Image.LANCZOS)
    obj = shadowed(rounded(s, radius), 40, 20, 14, 95, radius)
    if light:
        bg = Image.new('RGB', obj.size, PAPER); bg.paste(obj, (0, 0), obj); bg.save(OUT + name + '.jpg', quality=90, optimize=True)
    else:
        obj.save(OUT + name + '.png', optimize=True)
poster('a-weekly', 620)
poster('u-streakcard', 520)
print('mockups ok')
