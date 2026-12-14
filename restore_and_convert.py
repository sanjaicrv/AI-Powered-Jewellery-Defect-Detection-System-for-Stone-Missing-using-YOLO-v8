import argparse
from pathlib import Path, PurePosixPath
import zipfile

def restore_and_convert(zip_path, project_dir):
    if not zip_path.is_file():
        print(f"Error: Zip file not found at {zip_path}")
        return False
        
    print(f"Opening zip file {zip_path}...")
    with zipfile.ZipFile(zip_path, 'r') as zip_ref:
        # We only want to extract the label files (txt)
        # Zip structure:
        # train/labels/xxx.txt, valid/labels/xxx.txt, test/labels/xxx.txt
        all_files = zip_ref.namelist()
        label_files = [f for f in all_files if f.endswith('.txt') and 'labels/' in f]
        if not label_files:
            raise ValueError("Archive has no label files")
        project_dir.mkdir(parents=True, exist_ok=False)
        
        print(f"Found {len(label_files)} label files in zip. Extracting and converting to bounding boxes...")
        
        converted_count = 0
        bbox_count = 0
        empty_count = 0
        
        for file_in_zip in label_files:
            # Read label content directly from zip
            with zip_ref.open(file_in_zip) as f:
                content = f.read().decode('utf-8')
                
            lines = content.strip().split('\n')
            new_lines = []
            
            for line in lines:
                parts = line.strip().split()
                if not parts:
                    continue
                    
                class_id = int(parts[0])
                coords = [float(x) for x in parts[1:]]
                
                # Check if it is a bounding box (5 elements: class x_center y_center w h)
                if len(parts) == 5:
                    # Clip coords
                    clipped = [max(0.0, min(1.0, x)) for x in coords]
                    new_lines.append(f"{class_id} " + " ".join([f"{x:.6f}" for x in clipped]) + "\n")
                    bbox_count += 1
                elif len(parts) > 5 and len(coords) % 2 == 0:
                    # Polygon format (segmentation)
                    x_coords = coords[0::2]
                    y_coords = coords[1::2]
                    
                    xmin = min(x_coords)
                    xmax = max(x_coords)
                    ymin = min(y_coords)
                    ymax = max(y_coords)
                    
                    x_center = (xmin + xmax) / 2.0
                    y_center = (ymin + ymax) / 2.0
                    width = xmax - xmin
                    height = ymax - ymin
                    
                    # Clip
                    x_center = max(0.0, min(1.0, x_center))
                    y_center = max(0.0, min(1.0, y_center))
                    width = max(0.0, min(1.0, width))
                    height = max(0.0, min(1.0, height))
                    
                    new_lines.append(f"{class_id} {x_center:.6f} {y_center:.6f} {width:.6f} {height:.6f}\n")
                    converted_count += 1
                else:
                    print(f"Skipping unknown format line in {file_in_zip}: '{line}'")
            
            # Stage only expected split/labels/*.txt paths in a fresh directory.
            parts = PurePosixPath(file_in_zip).parts
            if (len(parts) != 3 or parts[0] not in {"train", "valid", "test"}
                    or parts[1] != "labels" or "\\" in file_in_zip or ":" in file_in_zip):
                raise ValueError(f"Unexpected archive path {file_in_zip}")
            dest_path = project_dir.joinpath(*parts)
            dest_path.parent.mkdir(parents=True, exist_ok=True)
            
            if new_lines:
                with open(dest_path, 'x', encoding='utf-8') as df:
                    df.writelines(new_lines)
            else:
                # If label is empty, write an empty file (meaning background sample)
                with open(dest_path, 'x', encoding='utf-8') as df:
                    pass
                empty_count += 1
                
        print(f"Restoration and conversion summary:")
        print(f"  Total polygon labels converted to bounding boxes: {converted_count}")
        print(f"  Total bounding box labels verified: {bbox_count}")
        print(f"  Total empty label files: {empty_count}")
        return True

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Stage converted Roboflow labels for review")
    parser.add_argument("archive", type=Path)
    parser.add_argument("--output", type=Path, default=Path(__file__).resolve().parent / "runs" / "converted")
    args = parser.parse_args()
    raise SystemExit(0 if restore_and_convert(args.archive, args.output) else 1)
