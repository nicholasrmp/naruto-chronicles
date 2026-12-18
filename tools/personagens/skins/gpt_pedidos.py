# Frente 1 (2026-12-16) — escreve o pedido do ChatGPT de cada tira do lote (gpt_lote/plano.json -> campo "pedido").
import json
R = 'tools/personagens/skins/trabalho/gpt_lote/plano.json'
REF = {
 'shikamaru': ("Shikamaru in his Chunin outfit: olive-green flak vest with high collar and scroll pockets, long dark sleeves, a red spiral patch ONLY on one upper arm "
               "and a white cloth tied on the other upper arm exactly as in cell 1, dark navy pants with white tape on the shins, blue sandals",
               "his classic outfit (gray-green open jacket, brown pants)"),
 'kakashi': ("Kakashi in his ANBU outfit: silver-gray chest armor plate over a dark navy sleeveless shirt, bare arms with a red spiral tattoo on the upper arm, "
             "gray metal arm guards on the forearms, black gloves, a white fox mask with red marks worn on the side of the head, a sword handle on the back, "
             "dark navy pants with white tape on the shins; keep his forehead protector, black face mask and spiky silver hair",
             "his jonin outfit (green flak vest, navy long sleeves)"),
 'sasuke': ("Sasuke in his black outfit: black high-collar one-piece jumpsuit with NO belt, ONLY ONE arm wrapped (the same arm that is wrapped in cell 1): "
            "white bandages with wide black straps and a beige band at the elbow, the other arm bare skin; both shins wrapped white with black straps; "
            "a small pouch at the hip; blue forehead protector",
            "his classic outfit (blue high-collar short-sleeve shirt, white shorts, white arm warmers)"),
}
EXTRA = {
 's2_': ("In cells 2 onward he is in his CURSED SEAL LEVEL 2 form: gray-brown skin, long spiky gray hair, dark face marks and big brown hand-shaped wings "
         "(and any fire, lightning or effect around him). KEEP that Level 2 body, skin color, hair, face, wings and effects exactly as they are; "
         "change ONLY his clothes into the black outfit of cell 1. "),
 'selo1_': "In cells 2 onward his skin and face stay exactly as drawn. ",
 'sharingan_': "Keep his red Sharingan eyes and any effect exactly as drawn. ",
 'mangekyo_': "Keep his red Mangekyo Sharingan eye and any effect exactly as drawn. ",
}
pl = json.load(open(R))
for p in pl:
    n, C = p['n'], p['C']; ref, cls = REF[p['pid']]
    ex = next((v for k, v in EXTRA.items() if p['folha'].startswith(k)), '')
    p['pedido'] = (f"Generate an image. The attached image is a pixel-art sprite sheet on a magenta background: {n + 1} cells in a {C}-column grid, read left to right, top to bottom. "
        f"Cell 1 (top-left) is the OUTFIT REFERENCE: {ref}. Cells 2 to {n + 1} are {n} frames of an animation of the SAME character wearing {cls}. {ex}"
        f"Redraw cells 2 to {n + 1} wearing the outfit of cell 1: keep EXACTLY the same pose, limbs, body size, proportions, hair, face, held objects and position of every frame; change ONLY the clothes. "
        f"Same 16-bit pixel-art style, thin dark outline, flat colors, hard pixel edges, no blur, no gradients. "
        f"Output EXACTLY {n} frames (count them), in the same order, in rows of {C} frames (the last row may be shorter), same scale for all frames, generous empty space between frames, "
        f"solid flat pure magenta #FF00FF background, no text, no numbers, no grid lines, no reference cell.")
json.dump(pl, open(R, 'w'), indent=1)
print(len(pl), max(len(p['pedido']) for p in pl))
print(pl[-1]['pedido'])
