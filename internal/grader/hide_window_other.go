//go:build !windows

package grader

import "os/exec"

func hideSubprocessWindow(_ *exec.Cmd) {}
