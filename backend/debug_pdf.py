import fitz


PDF_PATH = "sample_resume.pdf"


document = fitz.open(PDF_PATH)


for page_number, page in enumerate(document):

    print("\n" + "=" * 80)
    print(f"PAGE {page_number + 1}")
    print("=" * 80)

    blocks = page.get_text("dict")["blocks"]

    for block in blocks:

        if "lines" not in block:
            continue

        for line in block["lines"]:

            spans = line["spans"]

            if not spans:
                continue

            text = "".join(
                span["text"]
                for span in spans
            ).strip()

            if not text:
                continue

            font_size = max(
                span["size"]
                for span in spans
            )

            fonts = [
                span["font"]
                for span in spans
            ]

            print(
                f"TEXT: {text}"
            )

            print(
                f"SIZE: {font_size:.2f}"
            )

            print(
                f"FONT: {fonts}"
            )

            print("-" * 80)


document.close()