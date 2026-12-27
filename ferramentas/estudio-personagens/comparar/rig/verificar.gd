extends SceneTree


func _initialize():
	var packed = load("res://pinguim.glb")
	assert(packed != null)
	var p = packed.instantiate()
	root.add_child(p)
	await process_frame
	var skeleton = p.find_children("*", "Skeleton3D", true, false)[0]
	var player = p.find_children("*", "AnimationPlayer", true, false)[0]
	print("Articulações ", skeleton.get_bone_count(), " animações ", player.get_animation_list())
	assert(skeleton.get_bone_count() == 24)
	var head = skeleton.find_bone("Cabeca")
	assert(head >= 0)
	for clip in ["Respirar_e_olhar", "vergonha", "pulo"]:
		assert(player.has_animation(clip))
		player.play(clip)
		var length = player.get_animation(clip).length
		var initial = skeleton.get_bone_pose(head)
		var changes = 0
		for i in 80:
			player.advance(length / 80.0)
			for j in skeleton.get_bone_count():
				assert(skeleton.get_bone_global_pose(j).is_finite())
			if not skeleton.get_bone_pose(head).is_equal_approx(initial):
				changes += 1
		assert(changes > 30)
		print(clip, " ", length, " s, ", changes, " poses diferentes da inicial")
	print("GLB OK")
	quit()
