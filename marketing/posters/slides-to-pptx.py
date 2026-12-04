"""Puts the slide pictures made by how-it-works-slides.cjs into a PowerPoint file, one picture to a slide.
The slides are pictures, so their words cannot be edited in PowerPoint: change WORDS in the .cjs file and make them again.
    python3 marketing/posters/slides-to-pptx.py        (needs python-pptx)"""
import glob, os, re
from pptx import Presentation
from pptx.util import Inches

here = os.path.dirname(os.path.abspath(__file__))
pictures = sorted(glob.glob(os.path.join(here, 'slides', '*-slide-*.jpg')), key=lambda f: int(re.search(r'-slide-(\d+)', f).group(1)))
deck = Presentation()
deck.slide_width, deck.slide_height = Inches(13.333), Inches(7.5)
for picture in pictures:
    deck.slides.add_slide(deck.slide_layouts[6]).shapes.add_picture(picture, 0, 0, width=deck.slide_width, height=deck.slide_height)
deck.core_properties.title = 'Heroes of Fajr: how it works, and the rules'
to = os.path.join(here, re.sub(r'-slide-\d+\.jpg$', '-how-it-works.pptx', os.path.basename(pictures[0])))
deck.save(to)
print(f'made {os.path.basename(to)} with {len(pictures)} slides')
